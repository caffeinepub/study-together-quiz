import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Question, Subject } from "../backend";
import { useActor } from "./useActor";

export { Subject };
export type { Question };

export function useGetQuestions(subject: Subject | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Question[]>({
    queryKey: ["questions", subject],
    queryFn: async () => {
      if (!actor || subject === null) return [];
      return actor.getQuestions(subject);
    },
    enabled: !!actor && !isFetching && subject !== null,
  });
}

export function useSubmitScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      subject,
      score,
      totalQuestions,
    }: {
      subject: Subject;
      score: number;
      totalQuestions: number;
    }) => {
      if (!actor) return;
      await actor.submitScore(subject, BigInt(score), BigInt(totalQuestions));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["highScores"] });
    },
  });
}

export function useHighScores() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["highScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHighScores();
    },
    enabled: !!actor && !isFetching,
  });
}
