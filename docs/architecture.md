# Architecture

The deplo.ai Mobile application consists of two main parts:

## Mobile (Expo + React Native)
A cross-platform mobile application built with Expo and Expo Router for navigation.

## Backend (Node.js + Express)
A REST API built with Express.js, PostgreSQL, and Prisma ORM.

## Communication

The mobile app communicates with the backend via REST API using Axios. Environment variables configure the API base URL.
