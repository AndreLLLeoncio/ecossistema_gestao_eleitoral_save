/**
 * API Service - Módulo principal
 * 
 * Este arquivo mantém compatibilidade com as importações existentes,
 * mas o código foi modularizado em:
 * - api/config.ts - Configuração e função request
 * - api/auth.ts - Autenticação
 * - api/usuarios.ts - Operações de usuários
 * - api/enderecos.ts - Operações de endereços
 * - api/questionarios.ts - Operações de questionários
 * - api/entrevistas.ts - Operações de entrevistas
 * - api/respostas.ts - Operações de respostas
 * - api/sync.ts - Sincronização de dados
 */

// Re-exporta todas as funcionalidades do módulo api
export * from './api/index'
