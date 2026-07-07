/**
 * @file Domain module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const domainTypeDefs = `#graphql
  type Domain {
    id: ID!
    link: String
    dns: String
    status: String
    enterpriseId: ID!
    enterprise: Enterprise
    createdAt: Date!
  }

  input CreateDomainInput {
    link: String
    dns: String
    status: String
    enterpriseId: ID!
  }

  input UpdateDomainInput {
    link: String
    dns: String
    status: String
    enterpriseId: ID
  }

  extend type Query {
    domain(id: ID!): Domain
    domains(enterpriseId: ID): [Domain!]!
  }

  extend type Mutation {
    createDomain(input: CreateDomainInput!): Domain!
    updateDomain(id: ID!, input: UpdateDomainInput!): Domain!
    deleteDomain(id: ID!): Domain!
  }
`;
