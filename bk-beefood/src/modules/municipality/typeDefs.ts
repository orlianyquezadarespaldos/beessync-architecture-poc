/**
 * @file TypeDefs del catalogo Municipality.
 * @author Orliany Quezada
 */
export const municipalityTypeDefs = `#graphql
  type Municipality {
    id: ID!
    name: String!
    departmentId: ID!
    department: Department
    createdAt: Date!
    updatedAt: Date!
  }

  input MunicipalityFilterInput {
    departmentId: ID
  }

  extend type Query {
    municipality(id: ID!): Municipality
    municipalities(input: MunicipalityFilterInput): [Municipality!]!
  }
`;
