const AuditLog = require('../models/AuditLog');

const logAudit = async ({ action, entityType, entityId, actor, metadata, session }) => {
  await AuditLog.create(
    [
      {
        action,
        entityType,
        entityId: String(entityId),
        actor,
        metadata
      }
    ],
    session ? { session } : undefined
  );
};

module.exports = {
  logAudit
};
