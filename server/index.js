const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const cors = require('cors');

let todos = [
  { id: "1", title: "Learn Apollo Server", completed: false },
  { id: "2", title: "Build GraphQL API", completed: true }
];

async function startServer() {
  const app = express();

  // GraphQL Schema
  const typeDefs = gql`
    type Todo {
      id: ID!
      title: String!
      completed: Boolean!
    }

    type Query {
      getTodos: [Todo]
    }

    type Mutation {
      addTodo(title: String!): Todo
      toggleTodo(id: ID!): Todo
    }
  `;
  const resolvers = {
    Query: {
      getTodos: () => todos,
    },
    Mutation: {
      addTodo: (_, { title }) => {
        const newTodo = {
          id: String(todos.length + 1),
          title,
          completed: false,
        };
        todos.push(newTodo);
        return newTodo;
      },
      toggleTodo: (_, { id }) => {
        const todo = todos.find(t => t.id === id);
        if (todo) todo.completed = !todo.completed;
        return todo;
      }
    }
  };

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();

  app.use(cors());
  server.applyMiddleware({ app, path: '/graphql' });

  const PORT = 8000;
  app.listen(PORT, () => {
    console.log(` Mock GraphQL API ready at http://localhost:${PORT}${server.graphqlPath}`);
  });
}

startServer().catch(error => {
  console.error('Error starting server:', error);
  process.exit(1);
});
