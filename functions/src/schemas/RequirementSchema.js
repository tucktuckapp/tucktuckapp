import joi from "joi";
import { RequirementStatus } from "../shared/enums/RequirementStatus.js";

export const CreateRequirementRequestSchema = joi.object({
  name: joi.string().required(),
  email: joi.string().email().required(),
  device: joi.string().required(),
  address_reference: joi.string().required(),
  city: joi.string().required(),
  ip: joi.string().required(),
  latitude: joi.number().required(),
  longitude: joi.number().required(),
  phone: joi.string().required(),
});

export const PendingRequirementRequestSchema = joi.object({
  email: joi.string().email().required(),
});

export const ChangeRequirementStatusRequestSchema = joi.object({
  status: joi
    .string()
    .valid(
      RequirementStatus.PENDING,
      RequirementStatus.ASSIGNED,
      RequirementStatus.CONFIRMED,
      RequirementStatus.FINALIZED,
      RequirementStatus.ON_THE_WAY,
    )
    .required(),
  driverId: joi.string().required(),
});

export const CancelRequirementRequestSchema = joi.object({
  driverId: joi.string().required(),
});

export const GetRequirementByIDRequestSchema = joi.object({
  id: joi.string().required(),
});
