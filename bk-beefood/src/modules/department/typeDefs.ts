/**
 * @file TypeDefs del catalogo Department.
 * @author Orliany Quezada
 */
export const departmentTypeDefs = `#graphql
  type Department {
    id: ID!
    name: String!
    municipalities: [Municipality!]!
    createdAt: Date!
    updatedAt: Date!
  }

  extend type Query {
    department(id: ID!): Department
    departments: [Department!]!
  }
`;
