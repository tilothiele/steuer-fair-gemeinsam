async function up(knex) {
  const hasUsers = await knex.schema.hasTable('user_profiles')
  if (hasUsers) {
    await ensureIndexesAndTriggers(knex)
    return
  }

  await knex.schema.createTable('user_profiles', (table) => {
    table.increments('id').primary()
    table.string('login_id', 255).unique().notNullable()
    table.string('name', 255).nullable()
    table.string('steuernummer', 255).nullable()
    table.timestamp('created_at').defaultTo(knex.fn.now())
    table.timestamp('updated_at').defaultTo(knex.fn.now())
    table.timestamp('last_login').defaultTo(knex.fn.now())
  })

  await knex.schema.createTable('tax_data', (table) => {
    table.increments('id').primary()
    table.integer('user_id').notNullable().references('id').inTable('user_profiles').onDelete('CASCADE')
    table.integer('tax_year').notNullable().defaultTo(2024)
    table.string('partner_a_name', 255).nullable()
    table.string('partner_a_steuer_id', 255).nullable()
    table.decimal('partner_a_sek', 12, 2).nullable()
    table.integer('partner_a_tax_class').nullable()
    table.decimal('partner_a_fee', 12, 2).nullable()
    table.decimal('partner_a_fse', 12, 2).nullable()
    table.decimal('partner_a_gl', 12, 2).nullable()
    table.decimal('partner_a_gve', 12, 2).nullable()
    table.decimal('partner_a_gs', 12, 2).nullable()
    table.string('partner_b_name', 255).nullable()
    table.string('partner_b_steuer_id', 255).nullable()
    table.decimal('partner_b_sek', 12, 2).nullable()
    table.integer('partner_b_tax_class').nullable()
    table.decimal('partner_b_fee', 12, 2).nullable()
    table.decimal('partner_b_fse', 12, 2).nullable()
    table.decimal('partner_b_gl', 12, 2).nullable()
    table.decimal('partner_b_gve', 12, 2).nullable()
    table.decimal('partner_b_gs', 12, 2).nullable()
    table.decimal('joint_gsek', 12, 2).nullable()
    table.decimal('joint_gfe', 12, 2).nullable()
    table.decimal('joint_gfs', 12, 2).nullable()
    table.string('calculation_mode', 20).defaultTo('manual')
    table.timestamp('created_at').defaultTo(knex.fn.now())
    table.timestamp('updated_at').defaultTo(knex.fn.now())
    table.unique(['user_id', 'tax_year'])
  })

  await ensureIndexesAndTriggers(knex)
}

async function ensureIndexesAndTriggers(knex) {
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_tax_data_user_tax_year ON tax_data(user_id, tax_year)')
  await knex.raw('CREATE INDEX IF NOT EXISTS idx_user_profiles_login_id ON user_profiles(login_id)')

  await knex.raw(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    $$ language 'plpgsql';
  `)

  await knex.raw('DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles')
  await knex.raw(`
    CREATE TRIGGER update_user_profiles_updated_at
        BEFORE UPDATE ON user_profiles
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
  `)

  await knex.raw('DROP TRIGGER IF EXISTS update_tax_data_updated_at ON tax_data')
  await knex.raw(`
    CREATE TRIGGER update_tax_data_updated_at
        BEFORE UPDATE ON tax_data
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
  `)
}

async function down(knex) {
  await knex.raw('DROP TRIGGER IF EXISTS update_tax_data_updated_at ON tax_data')
  await knex.raw('DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles')
  await knex.raw('DROP FUNCTION IF EXISTS update_updated_at_column()')
  await knex.schema.dropTableIfExists('tax_data')
  await knex.schema.dropTableIfExists('user_profiles')
}

module.exports = { up, down }
