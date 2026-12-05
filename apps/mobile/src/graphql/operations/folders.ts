import { gql } from "@apollo/client";

export const FOLDER_FIELDS = gql`
  fragment MobileFolderFields on Folder {
    id
    namespace
    name
    color
    parentId
    itemCount
    childFolderCount
  }
`;
