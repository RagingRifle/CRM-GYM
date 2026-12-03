\getenv app_password TENANT_DB_PASSWORD
CREATE ROLE gymcrm LOGIN PASSWORD :'app_password';
ALTER DATABASE gymcrm OWNER TO gymcrm;
