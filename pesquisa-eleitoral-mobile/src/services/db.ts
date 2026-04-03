export async function obterRespostasPorEntrevistaId(entrevistaId: number) {
  await ensureDatabaseInitialized();
  const database = getDb();
  return await database.getAllAsync(
    `SELECT r.*
     FROM respostas r
     INNER JOIN (
       SELECT questaoId, MAX(id) AS maxId
       FROM respostas
       WHERE entrevistaId = ?
       GROUP BY questaoId
     ) ultimas ON ultimas.maxId = r.id
     ORDER BY r.id ASC`,
    [entrevistaId]
  );
}
import * as SQLite from 'expo-sqlite'

function getLocalISOString(): string {
  const date = new Date()
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const pad = (num: number) => String(Math.abs(num)).padStart(2, '0')
  
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  const seconds = pad(date.getSeconds())
  const ms = String(date.getMilliseconds()).padStart(3, '0')
  
  const offsetHours = pad(Math.floor(Math.abs(offset) / 60))
  const offsetMinutes = pad(Math.abs(offset) % 60)
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${ms}${sign}${offsetHours}:${offsetMinutes}`
}

let db: SQLite.SQLiteDatabase | null = null
let isDbReady = false
let initPromise: Promise<boolean | void> | null = null

async function ensureDatabaseInitialized() {
  if (isDbReady) return
  if (initPromise) return initPromise
  
  initPromise = initializeDatabase()
  await initPromise
}

function getDb() {
  if (!db) {
    db = SQLite.openDatabaseSync('pesquisa_eleitoral.db')
  }
  return db
}

export { getDb }

export function isDatabaseReady() {
  return isDbReady
}

export function setDatabaseReady() {
  isDbReady = true
  console.log('Banco de dados marcado como PRONTO para usar!')
}

export async function resetarBancoDados() {
  try {
    console.log('RESETANDO DADOS DE ENTREVISTAS E RESPOSTAS...')
    const database = getDb()
    
    await database.execAsync(`
      DELETE FROM respostas;
      DELETE FROM entrevistas;
    `)
    
    console.log('✅ Entrevistas e respostas deletadas! Questionários e questões mantidas.')
    return true
  } catch (error) {
    console.error('Erro ao resetar banco:', error)
    throw error
  }
}

export async function initializeDatabase() {
  if (isDbReady) {
    console.log(' Banco já foi inicializado')
    return
  }

  try {
    console.log('\n========================================')
    console.log('CRIANDO TABELAS DO BANCO DE DADOS')
    console.log('========================================\n')
    
    const database = getDb()

    const createTableCommands = [
      `CREATE TABLE IF NOT EXISTS enderecos (
        id INTEGER PRIMARY KEY,
        logradouro TEXT,
        numero TEXT,
        complemento TEXT,
        bairro TEXT,
        cidade TEXT,
        uf TEXT,
        cep TEXT,
        syncStatus TEXT DEFAULT 'synced'
      )`,
      `CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        cpf TEXT UNIQUE,
        email TEXT UNIQUE,
        telefone TEXT,
        idade INTEGER,
        enderecoId INTEGER,
        perfilId INTEGER,
        profileImage TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        syncStatus TEXT DEFAULT 'pending',
        FOREIGN KEY (enderecoId) REFERENCES enderecos(id)
      )`,
      `CREATE TABLE IF NOT EXISTS questionarios (
        id INTEGER PRIMARY KEY,
        titulo TEXT NOT NULL,
        ativo INTEGER DEFAULT 1,
        criadoEm TEXT,
        syncStatus TEXT DEFAULT 'synced'
      )`,
      `CREATE TABLE IF NOT EXISTS questoes (
        id INTEGER PRIMARY KEY,
        questionarioId INTEGER NOT NULL,
        enunciado TEXT NOT NULL,
        justificativa TEXT,
        opcoes TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS entrevistas (
        id INTEGER PRIMARY KEY,
        serverIdEntrevista INTEGER,
        questionarioId INTEGER NOT NULL,
        usuarioId INTEGER NOT NULL,
        pesquisadorId INTEGER NOT NULL,
        dataInicio TEXT DEFAULT CURRENT_TIMESTAMP,
        dataFim TEXT,
        finalizada INTEGER DEFAULT 0,
        latitude REAL,
        longitude REAL,
        syncStatus TEXT DEFAULT 'pending'
      )`,
      `CREATE TABLE IF NOT EXISTS respostas (
        id INTEGER PRIMARY KEY,
        questaoId INTEGER NOT NULL,
        entrevistaId INTEGER NOT NULL,
        opcaoTexto TEXT,
        justificativa TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        syncStatus TEXT DEFAULT 'pending'
      )`,
      `CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT,
        lastSync TEXT
      )`,
    ]

    for (const sql of createTableCommands) {
      await database.execAsync(sql)
    }

    try { await database.execAsync(`ALTER TABLE usuarios ADD COLUMN cpf TEXT`) } catch (error) {}
    try { await database.execAsync(`ALTER TABLE usuarios ADD COLUMN enderecoId INTEGER`) } catch (error) {}
    try { await database.execAsync(`ALTER TABLE usuarios ADD COLUMN profileImage TEXT`) } catch (error) {}

    console.log('Todas as tabelas criadas com sucesso!')

    const tables: any[] = await database.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )
    console.log('Tabelas criadas:', tables.map(t => t.name).join(', '))
    console.log('========================================\n')
    
    isDbReady = true
    console.log('BANCO DE DADOS PRONTO PARA USO!\n')
    return true
  } catch (error) {
    console.error('ERRO ao inicializar banco:', error)
    isDbReady = false
    throw error
  }
}


export interface Endereco {
  id: number
  logradouro?: string
  numero?: string
  complemento?: string
  bairro?: string
  cidade?: string
  uf?: string
  cep?: string
}

export interface Usuario {
  id: number
  nome: string
  cpf?: string
  email?: string
  telefone?: string
  idade?: number
  enderecoId?: number
  perfilId: number
  profileImage?: string
  endereco?: Endereco
}

export interface Questao {
  id: number
  questionarioId: number
  enunciado: string
  justificativa?: string
  opcoes: Array<{ texto: string }>
}

export interface Questionario {
  id: number
  titulo: string
  ativo: boolean
  criadoEm?: string
  questoes?: Questao[]
}

export interface Entrevista {
  id: number
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  dataInicio: string
  dataFim?: string
  finalizada: boolean
  latitude?: number
  longitude?: number
  syncStatus?: 'pending' | 'synced'
  questionario?: Questionario
  respostas?: Resposta[]
}

export interface Resposta {
  id: number
  questaoId: number
  entrevistaId: number
  opcaoTexto?: string | null
  justificativa?: string | null
  createdAt: string
  syncStatus?: 'pending' | 'synced'
}


export async function saveUsuarioLocal(usuario: any) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    await database.runAsync(
      `INSERT OR REPLACE INTO usuarios (id, nome, cpf, email, telefone, idade, enderecoId, perfilId, syncStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        usuario.id,
        usuario.nome,
        usuario.cpf || null,
        usuario.email || null,
        usuario.telefone || null,
        usuario.idade || null,
        usuario.enderecoId || null,
        usuario.perfilId || 3,
        'synced',
      ]
    )
  } catch (error) {
    console.error('Erro ao salvar usuário:', error)
    throw error
  }
}

export async function criarUsuarioLocal(usuario: any) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const result = await database.runAsync(
      `INSERT INTO usuarios (nome, cpf, email, telefone, idade, enderecoId, perfilId, syncStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        usuario.nome,
        usuario.cpf || null,
        usuario.email || null,
        usuario.telefone || null,
        usuario.idade || null,
        usuario.enderecoId || null,
        3,
        'pending',
      ]
    )
    return result.lastInsertRowId
  } catch (error) {
    console.error('Erro ao criar usuário:', error)
    throw error
  }
}

export async function listarUsuariosLocal(): Promise<Usuario[]> {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const usuarios: any[] = await database.getAllAsync(`SELECT * FROM usuarios WHERE perfilId = 3`)
    return usuarios as Usuario[]
  } catch (error) {
    console.error('Erro ao listar usuários locais:', error)
    return []
  }
}


export async function saveEnderecoLocal(endereco: any) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    await database.runAsync(
      `INSERT OR REPLACE INTO enderecos (id, logradouro, numero, complemento, bairro, cidade, uf, cep, syncStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        endereco.id,
        endereco.logradouro || null,
        endereco.numero || null,
        endereco.complemento || null,
        endereco.bairro || null,
        endereco.cidade || null,
        endereco.uf || null,
        endereco.cep || null,
        'synced',
      ]
    )
  } catch (error) {
    console.error('Erro ao salvar endereço:', error)
    throw error
  }
}

export async function criarEnderecoLocal(endereco: Partial<Endereco>) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const result = await database.runAsync(
      `INSERT INTO enderecos (logradouro, numero, complemento, bairro, cidade, uf, cep, syncStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        endereco.logradouro || null,
        endereco.numero || null,
        endereco.complemento || null,
        endereco.bairro || null,
        endereco.cidade || null,
        endereco.uf || null,
        endereco.cep || null,
        'pending',
      ]
    )
    return result.lastInsertRowId
  } catch (error) {
    console.error('Erro ao criar endereço:', error)
    throw error
  }
}

export async function obterEnderecoLocal(id: number): Promise<Endereco | null> {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const rows: any[] = await database.getAllAsync(
      `SELECT * FROM enderecos WHERE id = ?`,
      [id]
    )
    return rows.length > 0 ? (rows[0] as Endereco) : null
  } catch (error) {
    console.error('Erro ao obter endereço:', error)
    return null
  }
}


export async function salvarQuestionariosLocal(questionarios: Questionario[]) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    for (const q of questionarios) {
      await database.runAsync(
        `INSERT OR REPLACE INTO questionarios (id, titulo, ativo, criadoEm, syncStatus)
         VALUES (?, ?, ?, ?, ?)`,
        [q.id, q.titulo, q.ativo ? 1 : 0, q.criadoEm || null, 'synced']
      )

      if (q.questoes) {
        for (const quest of q.questoes) {
          await database.runAsync(
            `INSERT OR REPLACE INTO questoes (id, questionarioId, enunciado, justificativa, opcoes)
             VALUES (?, ?, ?, ?, ?)`,
            [quest.id, q.id, quest.enunciado, quest.justificativa || null, JSON.stringify(quest.opcoes || [])]
          )
        }
      }
    }
  } catch (error) {
    console.error('Erro ao salvar questionários:', error)
    throw error
  }
}

export async function listarQuestionariosLocal(): Promise<Questionario[]> {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const questionarios: any[] = await database.getAllAsync(
      `SELECT q.id, q.titulo, q.ativo, q.criadoEm FROM questionarios q WHERE q.ativo = 1 ORDER BY q.id DESC`
    )
    return questionarios as Questionario[]
  } catch (error) {
    console.error('Erro ao listar questionários:', error)
    return []
  }
}

export async function obterQuestionarioLocal(id: number): Promise<Questionario | null> {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const rows: any[] = await database.getAllAsync(
      `SELECT * FROM questionarios WHERE id = ?`,
      [id]
    )
    const questionario = rows.length > 0 ? rows[0] : null

    if (!questionario) return null

    const questoes: any[] = await database.getAllAsync(
      `SELECT * FROM questoes WHERE questionarioId = ?`,
      [id]
    )

    return {
      ...(questionario as Questionario),
      questoes: questoes.map((q: any) => ({
        ...q,
        opcoes: JSON.parse(q.opcoes || '[]'),
      })),
    }
  } catch (error) {
    console.error('Erro ao obter questionário:', error)
    return null
  }
}


export async function criarEntrevistaLocal(entrevista: Partial<Entrevista> & { syncStatus?: 'pending' | 'synced' }) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    
    const dataInicio = entrevista.dataInicio ?? getLocalISOString()
    
    const result = await database.runAsync(
      `INSERT INTO entrevistas (questionarioId, usuarioId, pesquisadorId, dataInicio, latitude, longitude, syncStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        entrevista.questionarioId ?? null,
        entrevista.usuarioId ?? null,
        entrevista.pesquisadorId ?? null,
        dataInicio,
        entrevista.latitude ?? null,
        entrevista.longitude ?? null,
        entrevista.syncStatus ?? 'pending',
      ]
    )
    return result.lastInsertRowId
  } catch (error) {
    console.error('Erro ao criar entrevista:', error)
    throw error
  }
}

export async function obterEntrevistaLocal(id: number): Promise<Entrevista | null> {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const rows: any[] = await database.getAllAsync(
      `SELECT * FROM entrevistas WHERE id = ?`,
      [id]
    )
    const entrevista = rows.length > 0 ? rows[0] : null

    if (!entrevista) return null

    const questionario = await obterQuestionarioLocal((entrevista as any).questionarioId)
    const respostas: any[] = await database.getAllAsync(
      `SELECT * FROM respostas WHERE entrevistaId = ?`,
      [id]
    )

    return {
      ...(entrevista as Entrevista),
      questionario: questionario || undefined,
      respostas: respostas as Resposta[],
    }
  } catch (error) {
    console.error('Erro ao obter entrevista:', error)
    return null
  }
}

export async function finalizarEntrevistaLocal(id: number, dataFim?: string) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    
    const finalDataFim = dataFim ?? getLocalISOString()
    
    await database.runAsync(
      `UPDATE entrevistas SET finalizada = 1, dataFim = ?, syncStatus = 'pending' WHERE id = ?`,
      [finalDataFim, id]
    )
  } catch (error) {
    console.error('Erro ao finalizar entrevista:', error)
    throw error
  }
}

export async function excluirEntrevistaLocal(id: number) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()

    await database.execAsync(`
      DELETE FROM respostas WHERE entrevistaId = ${id};
      DELETE FROM entrevistas WHERE id = ${id};
    `)
  } catch (error) {
    console.error('Erro ao excluir entrevista:', error)
    throw error
  }
}


export async function salvarRespostaLocal(resposta: Partial<Resposta>) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    if (!resposta.questaoId || !resposta.entrevistaId) {
      throw new Error('questaoId e entrevistaId são obrigatórios para salvar resposta')
    }

    const respostaExistente: any = await database.getFirstAsync(
      `SELECT id FROM respostas WHERE questaoId = ? AND entrevistaId = ? ORDER BY id DESC LIMIT 1`,
      [resposta.questaoId, resposta.entrevistaId]
    )

    if (respostaExistente?.id) {
      await database.runAsync(
        `UPDATE respostas
         SET opcaoTexto = ?, justificativa = ?, syncStatus = 'pending'
         WHERE id = ?`,
        [resposta.opcaoTexto ?? null, resposta.justificativa ?? null, respostaExistente.id]
      )
      return respostaExistente.id
    }

    const result = await database.runAsync(
      `INSERT INTO respostas (questaoId, entrevistaId, opcaoTexto, justificativa, syncStatus)
       VALUES (?, ?, ?, ?, ?)`,
      [resposta.questaoId, resposta.entrevistaId, resposta.opcaoTexto ?? null, resposta.justificativa ?? null, 'pending']
    )
    return result.lastInsertRowId
  } catch (error) {
    console.error('Erro ao salvar resposta:', error)
    throw error
  }
}


export async function atualizarServerIdEntrevista(localId: number, serverId: number) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    console.log(`  Mapeando entrevista local ${localId} → servidor ${serverId}`)
    await database.runAsync(
      `UPDATE entrevistas SET serverIdEntrevista = ? WHERE id = ?`,
      [serverId, localId]
    )
  } catch (error) {
    console.error(`Erro ao atualizar serverIdEntrevista:`, error)
    throw error
  }
}

export async function obterServerIdEntrevista(localId: number) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const result: any = await database.getFirstAsync(
      `SELECT serverIdEntrevista FROM entrevistas WHERE id = ?`,
      [localId]
    )
    return result?.serverIdEntrevista || localId
  } catch (error) {
    console.error(`Erro ao obter serverIdEntrevista:`, error)
    return localId
  }
}

export async function obterEntrevistasLocal(ids: number[]) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    
    if (ids.length === 0) return []
    
    const placeholders = ids.map(() => '?').join(',')
    const entrevistas: any[] = await database.getAllAsync(
      `SELECT * FROM entrevistas WHERE id IN (${placeholders})`,
      ids
    )
    
    return entrevistas as Entrevista[]
  } catch (error) {
    console.error('Erro ao obter entrevistas locais:', error)
    return []
  }
}

export async function obterDadosPendentes() {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    const usuarios: any[] = await database.getAllAsync(`SELECT * FROM usuarios WHERE syncStatus = 'pending'`)
    const entrevistas: any[] = await database.getAllAsync(`SELECT * FROM entrevistas WHERE syncStatus = 'pending'`)
    
    const respostas: any[] = await database.getAllAsync(`
      SELECT DISTINCT r.* FROM respostas r
      JOIN entrevistas e ON r.entrevistaId = e.id
      WHERE r.syncStatus = 'pending' OR e.syncStatus = 'pending'
    `)

    console.log('\nDADOS PENDENTES:')
    console.log(`   Usuários pending: ${usuarios.length}`)
    console.log(`   Entrevistas pending: ${entrevistas.length}`)
    console.log(`   Respostas pending: ${respostas.length}`)
    if (respostas.length > 0) {
      console.log('   Respostas detalhes:')
      for (const r of respostas) {
        console.log(`     - ID ${r.id}: questão ${r.questaoId}, entrevista ${r.entrevistaId}, syncStatus: ${r.syncStatus}`)
      }
    }

    return {
      usuarios: usuarios as Usuario[],
      entrevistas: entrevistas as Entrevista[],
      respostas: respostas as Resposta[],
    }
  } catch (error) {
    console.error('Erro ao obter dados pendentes:', error)
    return { usuarios: [], entrevistas: [], respostas: [] }
  }
}

export async function marcarComoSincronizado(tipo: string, id: number) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    await database.runAsync(`UPDATE ${tipo} SET syncStatus = 'synced' WHERE id = ?`, [id])
  } catch (error) {
    console.error(`Erro ao marcar ${tipo} como sincronizado:`, error)
  }
}

export async function marcarTodasRespostasComoSincronizadas(entrevistaId: number) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    await database.runAsync(
      `UPDATE respostas SET syncStatus = 'synced' WHERE entrevistaId = ?`,
      [entrevistaId]
    )
    console.log(`Todas as respostas da entrevista ${entrevistaId} marcadas como sincronizadas`)
  } catch (error) {
    console.error('Erro ao marcar respostas como sincronizadas:', error)
  }
}

export async function listarEntrevistasLocais(filtros?: {
  pesquisadorId?: number
  usuarioId?: number
  questionarioId?: number
  finalizada?: boolean
  dataInicio?: string
  dataFim?: string
}) {
  try {
    await ensureDatabaseInitialized()
    const database = getDb()
    
    const conditions: string[] = []
    const params: any[] = []
    
    if (filtros?.pesquisadorId !== undefined) {
      conditions.push('pesquisadorId = ?')
      params.push(filtros.pesquisadorId)
    }
    
    if (filtros?.usuarioId !== undefined) {
      conditions.push('usuarioId = ?')
      params.push(filtros.usuarioId)
    }
    
    if (filtros?.questionarioId !== undefined) {
      conditions.push('questionarioId = ?')
      params.push(filtros.questionarioId)
    }
    
    if (filtros?.finalizada !== undefined) {
      conditions.push('finalizada = ?')
      params.push(filtros.finalizada ? 1 : 0)
    }
    
    if (filtros?.dataInicio) {
      conditions.push('dataInicio >= ?')
      params.push(filtros.dataInicio)
    }
    
    if (filtros?.dataFim) {
      conditions.push('dataInicio <= ?')
      params.push(filtros.dataFim)
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const query = `SELECT * FROM entrevistas ${whereClause}`
    
    console.log('Query SQL:', query, params)
    
    const entrevistas: any[] = await database.getAllAsync(query, params)
    return entrevistas as Entrevista[]
  } catch (error) {
    console.error('Erro ao listar entrevistas locais:', error)
    return []
  }
}
