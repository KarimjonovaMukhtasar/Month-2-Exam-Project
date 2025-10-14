-- Active: 1759236905510@@127.0.0.1@5432@trello

create database trello;

create table users (
    id serial primary key,
    name varchar not null,
    email varchar not null unique,
    password varchar not null
);

create table boards (
    id serial primary key,
    title varchar not null
);

create table columnss (
    id serial primary key,
    board_id int REFERENCES boards (id) on delete Cascade,
    name varchar not null
);

create table tasks (
    id serial primary key,
    title varchar not null,
    "order" smallint,
    description text,
    user_id int REFERENCES users (id) on delete cascade,
    board_id int REFERENCES boards (id) on delete cascade,
    colmun_id int REFERENCES columns (id) on delete cascade
)

select * from boards;

INsert into boards (title) values ('TO-DO');

INSERT INTO COLUMNSS (board_id, name) VALUES (1, 'IN PROGRESS');

INSERT INTO
    tasks (
        title,
        order,
        description,
        user_id,
        board_id,
        colmun_id
    )
VALUES (
        'SLEEPING',
        1,
        'VERY NECESSARY',
        1,
        1,
        1
    );

select * from boards;

select * from columnss;

ALTER TABLE columnss RENAME TO columns;

ALTER TABLE columns RENAME COLUMN name TO title;