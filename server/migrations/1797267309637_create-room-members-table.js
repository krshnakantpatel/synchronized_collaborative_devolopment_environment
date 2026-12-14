
export const up = (pgm) => {
  pgm.createTable("room_members", {
    id: {
      type: "UUID",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    room_id: {
      type: "UUID",
      notNull: true,
      references: '"rooms"',
      onDelete: "CASCADE",
    },

    user_id: {
      type: "UUID",
      notNull: true,
      references: '"users"',
      onDelete: "CASCADE",
    },

    role: {
      type: "TEXT",
      notNull: true,
      default: "viewer",
    },

    joined_at: {
      type: "TIMESTAMPTZ",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },
  });

  pgm.addConstraint(
    "room_members",
    "room_members_role_check",
    {
      check: "role IN ('owner', 'editor', 'viewer')",
    }
  );

  pgm.addConstraint(
    "room_members",
    "room_members_unique_membership",
    {
      unique: ["room_id", "user_id"],
    }
  );

  pgm.createIndex("room_members", "user_id");
};

export const down = (pgm) => {
  pgm.dropTable("room_members");
};
