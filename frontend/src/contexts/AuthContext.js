import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuarioFirebase, setUsuarioFirebase] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroAcesso, setErroAcesso] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async (usuario) => {
      setUsuarioFirebase(usuario);
      if (usuario) {
        try {
          const perfilAtual = await api.perfil();
          setErroAcesso("");
          setPerfil(perfilAtual);
        } catch (erro) {
          setPerfil(null);
        }
      } else {
        setPerfil(null);
      }
      setCarregando(false);
    });
  }, []);

  const entrar = useCallback(async (identificador, senha) => {
    const { email } = await api.resolverLogin(identificador.trim());
    await signInWithEmailAndPassword(auth, email, senha);
  }, []);

  const cadastrar = useCallback(async (dados) => {
    await api.registrarPaciente(dados);
    await signInWithEmailAndPassword(auth, dados.email, dados.senha);
  }, []);

  const sair = useCallback(() => signOut(auth), []);

  const atualizarPerfilLocal = useCallback((novosDados) => {
    setPerfil((atual) => ({ ...atual, ...novosDados }));
  }, []);

  const valor = {
    usuarioFirebase,
    perfil,
    carregando,
    erroAcesso,
    tipoUsuario: perfil?.tipoUsuario,
    autenticado: Boolean(usuarioFirebase && perfil),
    entrar,
    cadastrar,
    sair,
    atualizarPerfilLocal,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth precisa ser usado dentro de um AuthProvider.");
  return contexto;
}
