/** @hime5 tactics-base.flag.pending-flag */
export type PendingFlag = Readonly<{ raise: () => void; take: () => boolean }>;

export const createFlag = (): PendingFlag => {
  let raised = true;
  return {
    raise: (): void => {
      raised = true;
    },
    take: (): boolean => {
      const was = raised;
      raised = false;
      return was;
    },
  };
};
