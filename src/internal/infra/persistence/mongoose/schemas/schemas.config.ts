import * as schemas from './index';

export const configSchemas = [
  {
    name: schemas.InAppChannelDocument.name,
    schema: schemas.InAppChannelSchema,
  },
  {
    name: schemas.InAppChannelEntryDocument.name,
    schema: schemas.InAppChannelEntrySchema,
  },
  {
    name: schemas.InAppChannelReadDocument.name,
    schema: schemas.InAppChannelReadSchema,
  },
  {
    name: schemas.InAppNotificationDocument.name,
    schema: schemas.InAppNotificationSchema,
  },
  {
    name: schemas.UserDocument.name,
    schema: schemas.UserSchema,
  },
  {
    name: schemas.RoleDocument.name,
    schema: schemas.RoleSchema,
  },
  {
    name: schemas.UserPasswordResetTokenDocument.name,
    schema: schemas.UserPasswordResetTokenSchema,
  },
  {
    name: schemas.UserRegistrationInvitationDocument.name,
    schema: schemas.UserRegistrationInvitationSchema,
  },
  {
    name: schemas.FileDocument.name,
    schema: schemas.FileSchema,
  },
  {
    name: schemas.ServiceEntryDocument.name,
    schema: schemas.ServiceEntrySchema,
  },
  {
    name: schemas.ServiceEntryAccessDocument.name,
    schema: schemas.ServiceEntryAccessSchema,
  },
  {
    name: schemas.ServiceEntrySurveyDocument.name,
    schema: schemas.ServiceEntrySurveySchema,
  },
  {
    name: schemas.ServiceEntrySurveyTemplateDocument.name,
    schema: schemas.ServiceEntrySurveyTemplateSchema,
  },
  {
    name: schemas.CustomerFiscalProfileDocument.name,
    schema: schemas.CustomerFiscalProfileSchema,
  },
  {
    name: schemas.CustomerDocument.name,
    schema: schemas.CustomerSchema,
  },
  {
    name: schemas.ServicePackageRecordDocument.name,
    schema: schemas.ServicePackageRecordSchema,
  },
  {
    name: schemas.ProviderDocument.name,
    schema: schemas.ProviderSchema,
  },
  {
    name: schemas.ProviderFiscalProfileDocument.name,
    schema: schemas.ProviderFiscalProfileSchema,
  },
  {
    name: schemas.ProviderBankingInfoDocument.name,
    schema: schemas.ProviderBankingInfoSchema,
  },
  {
    name: schemas.ContactDocument.name,
    schema: schemas.ContactSchema,
  },
  {
    name: schemas.RecipientGroupDocument.name,
    schema: schemas.RecipientGroupSchema,
  },
  {
    name: schemas.ExpirationStatusPolicyDocument.name,
    schema: schemas.ExpirationStatusPolicySchema,
  },
  {
    name: schemas.ExpirationNotificationPolicyDocument.name,
    schema: schemas.ExpirationNotificationPolicySchema,
  },
  {
    name: schemas.InternalAssetMaintenanceRecordDocument.name,
    schema: schemas.InternalAssetMaintenanceRecordSchema,
  },
  {
    name: schemas.InternalJobLockDocument.name,
    schema: schemas.InternalJobLockSchema,
  },
  {
    name: schemas.UserCustomerRelationshipDocument.name,
    schema: schemas.UserCustomerRelationshipSchema,
  },
  {
    name: schemas.CustomerServiceRecordDocument.name,
    schema: schemas.CustomerServiceRecordSchema,
  },
  {
    name: schemas.BillingRecordArchiveDocument.name,
    schema: schemas.BillingRecordArchiveSchema,
  },
  {
    name: schemas.BillingRecordCommentDocument.name,
    schema: schemas.BillingRecordCommentSchema,
  },
  {
    name: schemas.CustomerServiceRecordServiceTypeDocument.name,
    schema: schemas.CustomerServiceRecordServiceTypeSchema,
  },
  {
    name: schemas.SequenceCounterDocument.name,
    schema: schemas.SequenceCounterSchema,
  },
];
