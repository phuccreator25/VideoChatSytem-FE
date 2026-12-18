import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../redux/store";
import {
  clearInvitationActionStatus,
  onAcceptInvitation,
  onAddContact,
  onCancelSentInvitation,
  onDeclineInvitation,
  setInvitationActionStatus,
} from "../../redux/client/invitation.redux";
import useApplyRelationState from "./relationState.helper";
import { enqueueSnackbar } from "notistack";
import { updateContactRelation, updateInvitationId } from "../../redux/client/chat.redux";

type AcceptInvitationOptions = {
  showSuccessToast?: boolean;
  onUpdateOptionStatus?: (
    invitationId: string,
    nextStatus: "accepted" | "none",
  ) => void;
  TimeClear?: number | null;
};

type DeclineInvitationOptions = {
  showSuccessToast?: boolean;
  onUpdateOptionStatus?: (invitationId: string, nextStatus: "none") => void;
  TimeClear?: number | null;
};

type CancelInvitationOptions = {
  showSuccessToast?: boolean;
  onUpdateOptionStatus?: (invitationId: string, nextStatus: "none") => void;
  TimeClear?: number | null;
};

type executeInvitationActionType<TStatus extends "accepted" | "none"> = {
  invitationId: string;
  targetUserId?: string;
  options?: {
    showSuccessToast?: boolean;
    onUpdateOptionStatus?: (invitationId: string, nextStatus: TStatus) => void;
    TimeClear?: number | null;
  };
  request: () => Promise<unknown>;
  actionStatus: "accepted" | "declined" | "cancelled";
  relation: "none" | "add";
  optionStatus: TStatus;
  successMessage: string;
  errorFallbackMessage?: string;
};

export default function useInvitationAction() {
  const dispatch = useDispatch<AppDispatch>();
  const { applyRelationState } = useApplyRelationState();

  const executeInvitationAction = async <TStatus extends "accepted" | "none">({
    invitationId,
    targetUserId,
    options = {},
    request,
    actionStatus,
    relation,
    optionStatus,
    successMessage,
    errorFallbackMessage,
  }: executeInvitationActionType<TStatus>) => {
    const {
      TimeClear = null,
      showSuccessToast = true,
      onUpdateOptionStatus,
    } = options;

    if (!invitationId) return false;

    try {
      const res = await request();
      if (!res) return false;

      dispatch(
        setInvitationActionStatus({
          id: invitationId,
          status: actionStatus,
        }),
      );

      if (targetUserId) {
        await applyRelationState({
          userId: targetUserId,
          relation,
          invitationId: null,
        });
      }

      onUpdateOptionStatus?.(invitationId, optionStatus);

      if (TimeClear) {
        window.setTimeout(() => {
          dispatch(clearInvitationActionStatus(invitationId));
        }, TimeClear);
      }

      if (showSuccessToast) {
        enqueueSnackbar(successMessage, {
          variant: "success",
        });
      }

      return true;
    } catch (error: unknown) {
      const errMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      if (errorFallbackMessage) {
        enqueueSnackbar(
          errMessage || errorFallbackMessage,
          { variant: "error" },
        );
      } else {
        console.log("Error invitation action: ", error);
      }
      return false;
    }
  };

  const onHandleAcceptInvitation = (
    invitationId: string,
    targetUserId?: string,
    options: AcceptInvitationOptions = {},
  ) =>
    executeInvitationAction({
      invitationId,
      targetUserId,
      options,
      request: () => dispatch(onAcceptInvitation(invitationId)).unwrap(),
      actionStatus: "accepted",
      relation: "none",
      optionStatus: "accepted",
      successMessage: "Invitation accepted successfully",
    });

  const onHandleDeclineInvitation = (
    invitationId: string,
    targetUserId?: string,
    options: DeclineInvitationOptions = {},
  ) =>
    executeInvitationAction({
      invitationId,
      targetUserId,
      options,
      request: () => dispatch(onDeclineInvitation(invitationId)).unwrap(),
      actionStatus: "declined",
      relation: "add",
      optionStatus: "none",
      successMessage: "Invitation declined successfully",
      errorFallbackMessage: "Failed to decline invitation",
    });

  const onHandleCancelInvitation = (
    invitationId: string,
    targetUserId?: string,
    options: CancelInvitationOptions = {},
  ) =>
    executeInvitationAction({
      invitationId,
      targetUserId,
      options,
      request: () => dispatch(onCancelSentInvitation(invitationId)).unwrap(),
      actionStatus: "cancelled",
      relation: "add",
      optionStatus: "none",
      successMessage: "Invitation canceled successfully",
      errorFallbackMessage: "Failed to cancel invitation",
    });

  const onHandleAddInvitation = async (targetUserId: string, invitationMessage: string | undefined) => {

    if (!targetUserId) return false

    try {
      const res = await dispatch(onAddContact({ userId: targetUserId, invitationMessage })).unwrap();

      if (!res) return false

      await dispatch(
        updateContactRelation({ userId: targetUserId, relation: "sent" }),
      );

      await dispatch(
        updateInvitationId({
          userId: targetUserId,
          invitationId: res.invitationId,
        }),
      );

      enqueueSnackbar("Invitation sent successfully", {
        variant: "success",
      });

      return true
    } catch (error: any) {
      console.log('ERROR INVITATION: ', error);
      return false;
    }
  };

  return {
    onHandleAcceptInvitation,
    onHandleDeclineInvitation,
    onHandleCancelInvitation,
    onHandleAddInvitation
  };
}
