import { useMutation } from "@apollo/client/react";
import { useCallback } from "react";
import {
  CreateFolderDocument,
  MealPlanDocument,
  type CreateFolderInput,
} from "@/src/graphql";

export function useCreateFolder() {
  const [createFolderMutation, createState] = useMutation(CreateFolderDocument, {
    refetchQueries: [{ query: MealPlanDocument }],
    awaitRefetchQueries: true,
  });

  const createFolder = useCallback(
    (input: CreateFolderInput) => createFolderMutation({ variables: { input } }),
    [createFolderMutation],
  );

  return {
    createFolder,
    creating: createState.loading,
  };
}
