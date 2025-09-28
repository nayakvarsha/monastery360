import { gql } from "@apollo/client";

export const GET_MONASTERIES = gql`
  query GetMonasteries {
    monasteries {
      id
      name
      description
      coords
      thumbnail
      panorama
    }
  }
`;
