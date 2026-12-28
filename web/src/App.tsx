// parte de autenticacao
import type { User } from './user/type'
import { lerToken, limparToken } from './auth/auth'

import { useEffect, useState } from 'react';
import { api, urlArquivo } from './api';
import type { Post } from './post/type';
import './App.css';
import Navbar from './components/navbar/navbar';

function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usuario, setUsuario] = useState<User | null>(null)

  // logica do useEffect para guardar o token do user
  useEffect(() => {
    if (!lerToken()) {
      return
    }
    api<User>('/auth/me')
      .then(setUsuario)
      .catch(() => {
        limparToken()
        setUsuario(null)
      })
  }, [])

  useEffect(() => {
    api<Post[]>('/posts')
      .then((dados) => setPosts(Array.isArray(dados) ? dados : []))
      .catch((error: unknown) => {
        const mensagem = error instanceof Error ? error.message : 'Erro ao carregar o feed'
        setErro(mensagem)
        setPosts([])
      })
      .finally(() => setCarregando(false))
  }, [])

  const listaPosts = Array.isArray(posts) ? posts : []

  return (
    <div className="app">
      <Navbar />
      <header className="topo" id="inicio">
        <h1>Feira Livre</h1>
        <p>Posts, barracas e produtos da feira</p>
        {usuario ? <p>Olá, {usuario.nome}</p> : <p>Visitante</p>}
      </header>
      <main className="conteudo">
        <h2>Feed</h2>
        {carregando && <p>Carregando posts...</p>}
        {erro && <p className="erro">{erro}</p>}
        {!carregando && !erro && listaPosts.length === 0 && <p>Nenhum post ainda.</p>}
        <ul className="feed">
          {listaPosts.map((post) => (
            <li key={post.id} className="post">
              <div className="autor">
                {post.user?.foto && (
                  <img
                    src={urlArquivo(post.user.foto)}
                    alt=""
                    className="avatar"
                  />
                )}
                <strong>{post.user?.nome ?? 'Usuário'}</strong>
              </div>
              <p>{post.texto}</p>
              <div className="midias">
                {(Array.isArray(post.midias) ? post.midias : []).map((midia) => (
                  <img
                    key={midia}
                    src={urlArquivo(midia)}
                    alt=""
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
export default App