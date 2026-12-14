export const up = (pgm) => {
    pgm.createTable("users" , {
        id : {
            type : "UUID",
            primaryKey : true,
            default : pgm.func("gen_random_uuid()"),
        },

        email : {
            type : "TEXT",
            notNull : true,
            unique : true
        },
        
        username : {
            type : "TEXT",
            notNull : true,
            unique : true
        },

        password_hash : {
            type : "TEXT",
            notNull : true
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

    pgm.addConstraint("users" , "users_username_length_check" , {
        check : "char_length(username) >= 3",
    });
};

export const down = (pgm) =>{
    pgm.dropTable("users");
};