import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function listarEntrevistados() {
  return await dbService.listarUsuariosLocal()
}

export async function verificarEmailExistente(email: string): Promise<{ existe: boolean; usuario?: any }> {
  const usuarios = await dbService.listarUsuariosLocal()
  const usuario = usuarios.find(u => u.email && u.email.toLowerCase() === email.toLowerCase())
  return usuario ? { existe: true, usuario } : { existe: false }
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
}) {
  const userId = await dbService.criarUsuarioLocal(payload)
  return {
    usuario: {
      id: userId as number,
      nome: payload.nome,
      cpf: payload.cpf || undefined,
      email: payload.email || '',
      telefone: payload.telefone || undefined,
      idade: payload.idade || undefined,
      enderecoId: payload.enderecoId || undefined,
      perfil: 'entrevistado',
    },
    senhaTemporaria: 'offline',
  }
}

export async function atualizarEntrevistado(id: number, payload: {
  nome?: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
  profileImage?: string | null
}) {
  const usuarios = await listarUsuariosLocal();
  const usuario = usuarios.find(u => u.id === id);
  if (!usuario) return { id, ...payload };
  const usuarioAtualizado = {
    ...usuario,
    ...payload,
  };
  await dbService.saveUsuarioLocal(usuarioAtualizado);
  return usuarioAtualizado;
}


import type { Usuario } from "../db"
import { listarUsuariosLocal, obterEnderecoLocal } from "../db"

export async function obterUsuario(id: number): Promise<Usuario | null> {
  const usuarios = await listarUsuariosLocal();
  const usuario = usuarios.find(u => u.id === id);
  if (!usuario) return null;
  if (usuario.enderecoId) {
    const endereco = await obterEnderecoLocal(usuario.enderecoId);
    usuario.endereco = endereco === null ? undefined : endereco;
  } else {
    usuario.endereco = undefined;
  }
  return usuario;
}
