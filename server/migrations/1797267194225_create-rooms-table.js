
export const up = (pgm) => {
  pgm.createTable("rooms", {
    id: {
      type: "UUID",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    name: {
      type: "TEXT",
      notNull: true,
    },

    owner_id: {
      type: "UUID",
      notNull: true,
      references: '"users"',
      onDelete: "CASCADE",
    },

    is_active: {
      type: "BOOLEAN",
      notNull: true,
      default: true,
    },

    join_code_hash: {
      type: "TEXT",
      notNull: true,
      unique: true,
    },

    created_at: {
      type: "TIMESTAMPTZ",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },

    updated_at: {
      type: "TIMESTAMPTZ",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },
  });

  pgm.addConstraint("rooms", "rooms_name_length_check", {
    check: "char_length(name) BETWEEN 1 AND 100",
  });

  pgm.createIndex("rooms", "owner_id");
};

export const down = (pgm) => {
  pgm.dropTable("rooms");
};
