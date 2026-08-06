// 数据同步工具：Supabase（云端）→ 本地 PostgreSQL
// 用法：
//   SUPABASE_URL="postgresql://..." node scripts/sync-supabase-to-local.mjs
//   （可选 LOCAL_DATABASE_URL 覆盖本地连接串，默认连本机 kitchen_manager）
// 会清空本地库全部表数据后，从云端重新灌入（表结构需一致）
// ⚠️ 连接串（含密码）通过环境变量提供，不要硬编码进脚本
import pg from 'pg'

const SUPABASE_URL = process.env.SUPABASE_URL
const LOCAL_URL = process.env.LOCAL_DATABASE_URL ||
  'postgresql://cqx@localhost:5432/kitchen_manager'

if (!SUPABASE_URL) {
  console.error('缺少 SUPABASE_URL 环境变量，示例：')
  console.error('  SUPABASE_URL="postgresql://user:pass@host:5432/db" node scripts/sync-supabase-to-local.mjs')
  process.exit(1)
}

// 表顺序：先主表（无外键依赖），后关联表
const TABLES = [
  'kitchenware', 'seasonings', 'seasoning_combos', 'ingredients', 'recipes',
  'menu_plans', 'shopping_lists', 'recipe_ingredients', 'recipe_steps',
  'recipe_seasonings', 'shopping_items', 'feedbacks',
]

async function main() {
  const supabase = new pg.Client({ connectionString: SUPABASE_URL })
  const local = new pg.Client({ connectionString: LOCAL_URL })
  await supabase.connect()
  await local.connect()
  console.log('连接成功：Supabase → 本地\n')

  // 1. 清空本地所有表（先删关联表再主表，避免外键冲突）
  await local.query('BEGIN')
  try {
    await local.query('TRUNCATE TABLE ' + TABLES.slice().reverse().join(', ') + ' CASCADE')
    await local.query('COMMIT')
  } catch (e) {
    await local.query('ROLLBACK')
    throw e
  }
  console.log('本地库已清空')

  // 2. 逐表从云端读取并写入本地
  for (const table of TABLES) {
    const { rows } = await supabase.query(`SELECT * FROM "${table}"`)
    if (rows.length === 0) { console.log(`${table}: 0 条（无数据）`); continue }
    const cols = Object.keys(rows[0])
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ')
    const sql = `INSERT INTO "${table}" (${cols.map((c) => `"${c}"`).join(', ')}) VALUES (${placeholders})`
    for (const row of rows) {
      await local.query(sql, cols.map((c) => row[c]))
    }
    console.log(`${table}: ${rows.length} 条已同步`)
  }

  console.log('\n同步完成 ✅')
  await supabase.end()
  await local.end()
}

main().catch((e) => { console.error('同步失败:', e.message); process.exit(1) })
