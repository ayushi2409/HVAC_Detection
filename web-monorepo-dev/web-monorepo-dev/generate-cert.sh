#!/bin/bash

if [ ! -f ./nginx/etc/ssl/certs/nclarity-wildcard.crt ]; then
    # shellcheck disable=2086,2046
    docker run --rm -v $(pwd)/nginx/etc/ssl/certs:/export frapsoft/openssl req -nodes -x509 -new -newkey rsa:2048 -sha256 -days 3560 \
        -extensions v3_req \
        -config /export/san.cnf \
        -out /export/nclarity-wildcard.crt -keyout /export/privkey.pem
fi