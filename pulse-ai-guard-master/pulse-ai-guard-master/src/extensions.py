"""Flask extensions bound in create_app to avoid circular imports with route/model code."""

from flask_caching import Cache

cache = Cache()
