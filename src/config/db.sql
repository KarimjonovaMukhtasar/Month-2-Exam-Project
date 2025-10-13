-- Active: 1759236905510@@127.0.0.1@5432@trello


create database trello;

create table users(id serial primary key,
        name varchar not null,
        email varchar not null unique,
        password varchar not null);

create table boards(id serial primary key,
        title varchar not null);

create table columnss(id serial primary key,
        board_id int REFERENCES boards(id) on delete Cascade,
        name varchar not null);

create table tasks(id serial primary key,
        title varchar not null,
        "order" smallint,
        description text,
        user_id int REFERENCES users(id) on delete cascade,
        board_id int REFERENCES boards(id) on delete cascade,
        colmun_id int REFERENCES columns(id) on delete cascade)

