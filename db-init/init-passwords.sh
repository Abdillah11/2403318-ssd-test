#!/bin/bash
set -e

mysql --local-infile=1 -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" <<-EOSQL
  SET GLOBAL local_infile = 1;

  CREATE TABLE IF NOT EXISTS common_passwords (
    password VARCHAR(255) PRIMARY KEY
  );

  LOAD DATA LOCAL INFILE '/docker-entrypoint-initdb.d/100k-most-used-passwords-NCSC.txt'
  INTO TABLE common_passwords
  LINES TERMINATED BY '\n';
EOSQL