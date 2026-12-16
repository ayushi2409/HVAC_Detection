#!/bin/bash

# Check if two arguments were provided
if [ "$#" -ne 2 ]; then
  echo "Usage: $0 <path_to_package.json> <suffix>"
  exit 1
fi

# Assign the first argument as the path to package.json
PACKAGE_JSON_PATH="$1"
SUFFIX="$2"

# Get current branch name
current_branch=$(git rev-parse --abbrev-ref HEAD)

# Extract current version from package.json using jq
current_version=$(jq -r '.version' $PACKAGE_JSON_PATH)

# Split the version into core and pre-release parts
core_version=$(echo $current_version | cut -d'-' -f1)
pre_release=$(echo $current_version | cut -s -d'-' -f2)
app_name=$(jq -r '.name | split("/") | last' $PACKAGE_JSON_PATH)

increment_version() {
  local prefix=$1
  local current_count=$2
  if [ -z "$current_count" ]; then
    # If pre-release part is not present, start with 1
    echo "${core_version}-${prefix}.1"
  else
    # If pre-release part is present, increment it
    local new_count=$((current_count + 1))
    echo "${core_version}-${prefix}.${new_count}"
  fi
}

if [[ $SUFFIX == 'staging' ]]; then
  # Increase beta version
  if [[ $pre_release =~ beta ]]; then
    beta_count=$(echo $pre_release | cut -d'.' -f2)
    new_version=$(increment_version "beta" $beta_count)
  else
    new_version=$(increment_version "beta")
  fi
elif [[ $SUFFIX == 'production' ]]; then
  # Increase alpha version
  if [[ $pre_release =~ alpha ]]; then
    alpha_count=$(echo $pre_release | cut -d'.' -f2)
    new_version=$(increment_version "alpha" $alpha_count)
  else
    new_version=$(increment_version "alpha")
  fi
elif [[ $SUFFIX == 'development' ]]; then
  # Increase dev version
  if [[ $pre_release =~ dev ]]; then
    dev_count=$(echo $pre_release | cut -d'.' -f2)
    new_version=$(increment_version "dev" $dev_count)
  else
    new_version=$(increment_version "dev")
  fi
else
  echo "Branch not recognized. No version update."
  exit 1
fi

# Update version in package.json using jq
jq --arg new_version "$new_version" '.version = $new_version' $PACKAGE_JSON_PATH > temp.json && mv temp.json $PACKAGE_JSON_PATH

echo "Updated version to $new_version"

echo "version=${new_version}" >> $GITHUB_OUTPUT

# Git commit and push
git_dir=$(dirname "$PACKAGE_JSON_PATH")
# Change to the directory where package.json is located
cd "$git_dir"

INPUT_EMAIL="github-action@users.noreply.github.com"
INPUT_NAME="nClarity Bot"
INPUT_ACTOR=GITHUB_ACTOR

git config --global user.email "${INPUT_EMAIL}"
git config --global user.name "${INPUT_NAME}"
git config --global user.password ${PAT}

echo "GIT_USER=${INPUT_ACTOR}:${PAT}" >> $GITHUB_ENV

git pull

# Add the updated package.json to the staging area
git add "$(basename "$PACKAGE_JSON_PATH")"
# Commit the change. Make sure to escape any special characters in the commit message.
git commit -m "chore: release $app_name@$new_version [skip ci]"
# Push the commit to the remote repository
git push

# Optionally, create a new tag
git tag -a "$app_name@$new_version" -m "chore: release $app_name@$new_version"
git push
