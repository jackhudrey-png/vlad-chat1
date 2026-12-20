
import React, { useEffect, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  MessageCircle,
  Send,
  LogOut,
  Plus,
  UserRound,
  ArrowLeft,
  X,
  Paperclip
} from 'lucide-react';

type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url?: string | null;
};

type Chat = {
  id: string;
  title: string | null;
  is_group: boolean;
  updated_at: string;
  peer?: Profile;
};

type Msg = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  attachment_size?: number | null;
  signed_url?: string | null;
};

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

const styles = `
* { box-sizing: border-box; }
body { margin: 0; background: #0e1621; color: #e8edf3; font-family: Arial, sans-serif; }
button, input { font: inherit; }
button { cursor: pointer; }
.vc-app { height: 100dvh; display: flex; background: #0e1621; overflow: hidden; }
.vc-sidebar { width: 340px; min-width: 290px; background: #17212b; border-right: 1px solid #253341; display: flex; flex-direction: column; }
.vc-brand { padding: 20px; display: flex; align-items: center; gap: 12px; font-size: 21px; font-weight: 700; color: #60a9e8; }
.vc-search { padding: 0 14px 14px; }
.vc-search input, .vc-field { width: 100%; background: #242f3d; color: white; border: 1px solid transparent; border-radius: 12px; padding: 13px 15px; outline: none; }
.vc-search input:focus, .vc-field:focus { border-color: #3390ec; }
.vc-profile { padding: 12px 16px; border-top: 1px solid #253341; display: flex; align-items: center; gap: 10px; }
.vc-avatar { width: 43px; height: 43px; border-radius: 50%; background: #2879b9; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; flex-shrink: 0; }
.vc-profile-info { min-width: 0; flex: 1; }
.vc-profile-info strong, .vc-profile-info small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vc-profile-info small { color: #91a1b1; margin-top: 4px; }
.vc-icon-btn { border: 0; background: transparent; color: #9eacba; padding: 9px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; }
.vc-icon-btn:hover { background: #293746; color: white; }
.vc-chat-list { overflow-y: auto; flex: 1; }
.vc-chat-item { width: 100%; display: flex; gap: 12px; align-items: center; text-align: left; padding: 13px 16px; border: 0; color: white; background: transparent; }
.vc-chat-item:hover, .vc-chat-item.active { background: #253443; }
.vc-chat-info { flex: 1; min-width: 0; }
.vc-chat-info strong, .vc-chat-info small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.vc-chat-info small { color: #91a1b1; margin-top: 5px; }
.vc-empty-list { color: #8796a5; text-align: center; padding: 30px 18px; line-height: 1.5; }
.vc-main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: #0e1621; }
.vc-header { min-height: 68px; padding: 10px 18px; display: flex; align-items: center; gap: 12px; background: #17212b; border-bottom: 1px solid #253341; }
.vc-header-info { flex: 1; min-width: 0; }
.vc-header-info strong, .vc-header-info small { display: block; }
.vc-header-info small { color: #91a1b1; margin-top: 4px; }
.vc-messages { flex: 1; overflow-y: auto; padding: 22px; display: flex; flex-direction: column; gap: 10px; }
.vc-message { max-width: min(72%, 560px); padding: 10px 13px; background: #182533; border-radius: 13px 13px 13px 3px; align-self: flex-start; overflow-wrap: anywhere; }
.vc-message.mine { background: #245c83; align-self: flex-end; border-radius: 13px 13px 3px 13px; }
.vc-message-time { font-size: 10px; color: #b6c8d8; text-align: right; margin-top: 5px; }
.vc-composer { padding: 14px 18px; display: flex; align-items: center; gap: 10px; background: #17212b; }
.vc-composer input[type="text"] { flex: 1; min-width: 0; background: #242f3d; border: 0; border-radius: 12px; padding: 14px; color: white; outline: none; }
.vc-send { width: 46px; height: 46px; border: 0; border-radius: 50%; background: #3390ec; color: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.vc-send:disabled { opacity: .5; cursor: default; }
.vc-center { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; padding: 25px; color: #8796a5; }
.vc-center-inner { max-width: 350px; line-height: 1.6; }
.vc-error { color: #ff8585; background: #482b35; padding: 11px 14px; border-radius: 10px; margin: 10px 16px; font-size: 13px; overflow-wrap: anywhere; }
.vc-notice { color: #8bd5a5; padding: 10px 16px; font-size: 13px; }
.vc-auth-wrap { min-height: 100dvh; background: #0e1621; display: flex; align-items: center; justify-content: center; padding: 20px; }
.vc-auth-card { width: 100%; max-width: 420px; padding: 32px; border-radius: 20px; background: #17212b; border: 1px solid #253341; }
.vc-auth-card h1 { margin: 20px 0 8px; }
.vc-auth-card p { color: #91a1b1; line-height: 1.5; }
.vc-auth-card label { display: block; margin: 16px 0 7px; color: #c5d0da; font-size: 13px; }
.vc-primary { width: 100%; border: 0; background: #3390ec; color: white; border-radius: 11px; padding: 13px; font-weight: bold; margin-top: 20px; }
.vc-primary:disabled { opacity: .5; }
.vc-switch { width: 100%; background: transparent; border: 0; color: #62aef0; margin-top: 17px; }
.vc-add-panel { padding: 15px; background: #1d2b39; border-bottom: 1px solid #334454; }
.vc-add-panel form { display: flex; gap: 8px; margin-top: 10px; }
.vc-add-panel input { flex: 1; min-width: 0; }
.vc-add-panel button { border: 0; background: #3390ec; color: white; border-radius: 9px; padding: 0 13px; }
.vc-mobile-back { display: none; }
.vc-file-preview { display: flex; align-items: center; gap: 6px; min-width: 0; max-width: 180px; color: #8fc8fa; font-size: 12px; }
.vc-file-preview span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vc-attachment-image { display: block; max-width: 100%; max-height: 300px; border-radius: 10px; object-fit: contain; }
.vc-attachment-link { color: #b9dcff; text-decoration: none; display: inline-flex; align-items: center; gap: 7px; }
.vc-attachment-link:hover { text-decoration: underline; }
@media (max-width: 650px) {
  .vc-sidebar { width: 100%; min-width: 0; border: 0; }
  .vc-main { width: 100%; }
  .vc-app.vc-chat-open .vc-sidebar { display: none; }
  .vc-app:not(.vc-chat-open) .vc-main { display: none; }
  .vc-mobile-back { display: inline-flex; }
  .vc-messages { padding: 14px; }
  .vc-message { max-width: 85%; }
  .vc-auth-card { padding: 24px; }
  .vc-composer { padding: 10px; gap: 5px; }
  .vc-file-preview { max-width: 90px; }
}
`;

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [display, setDisplay] = useState('');

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [chats, setChats] = useState<Chat[]>([]);
  const [active, setActive] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newUser, setNewUser] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [editDisplay, setEditDisplay] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function loadChats(userId: string) {
    if (!supabase) return;

    const { data, error } = await supabase
      .from('conversation_members')
      .select('conversation_id, conversations(id,title,is_group,updated_at)')
      .eq('user_id', userId);

    if (error) {
      setError(error.message);
      return;
    }

    const loaded: Chat[] = [];

    for (const row of data || []) {
      const conversation = Array.isArray(row.conversations)
        ? row.conversations[0]
        : row.conversations;

      if (!conversation) continue;

      let peer: Profile | undefined;

      if (!conversation.is_group) {
        const { data: members } = await supabase
          .from('conversation_members')
          .select('user_id, profiles(id,username,display_name,avatar_url)')
          .eq('conversation_id', row.conversation_id)
          .neq('user_id', userId);

        const member = members?.[0] as any;

        if (member?.profiles) {
          peer = Array.isArray(member.profiles)
            ? member.profiles[0]
            : member.profiles;
        }
      }

      loaded.push({ ...conversation, peer });
    }

    loaded.sort((a, b) =>
      (b.updated_at || '').localeCompare(a.updated_at || '')
    );

    setChats(loaded);
  }

  useEffect(() => {
    if (!supabase || !session?.user) {
      setProfile(null);
      setChats([]);
      return;
    }

    let alive = true;

    async function loadProfile() {
      const { data, error } = await supabase!
        .from('profiles')
        .select('id,username,display_name,avatar_url')
        .eq('id', session.user.id)
        .maybeSingle();

      if (!alive) return;

      if (error) {
        setError(error.message);
      } else {
        setProfile(data);
      }

      await loadChats(session.user.id);
    }

    loadProfile();

    return () => {
      alive = false;
    };
  }, [session?.user?.id]);

  async function prepareMessage(message: Msg): Promise<Msg> {
    if (!supabase || !message.attachment_url) return message;

    const { data, error } = await supabase.storage
      .from('chat-files')
      .createSignedUrl(message.attachment_url, 3600);

    if (error) {
      console.error('Не удалось получить ссылку на файл:', error.message);
      return message;
    }

    return {
      ...message,
      signed_url: data.signedUrl
    };
  }

  useEffect(() => {
    if (!supabase || !active || !session?.user) {
      setMessages([]);
      return;
    }

    let alive = true;

    async function loadMessages() {
      const { data, error } = await supabase!
        .from('messages')
        .select('id,conversation_id,sender_id,body,created_at,attachment_url,attachment_name,attachment_type,attachment_size')
        .eq('conversation_id', active!.id)
        .order('created_at', { ascending: true });

      if (!alive) return;

      if (error) {
        setError(error.message);
      } else {
        const prepared = await Promise.all(
          (data || []).map((message) => prepareMessage(message as Msg))
        );

        if (alive) setMessages(prepared);
      }
    }

    loadMessages();

    const channel = supabase
      .channel('chat-' + active.id)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${active.id}`
        },
        async (payload) => {
          const message = await prepareMessage(payload.new as Msg);

          if (!alive) return;

          setMessages((old) => {
            if (old.some((item) => item.id === message.id)) return old;
            return [...old, message];
          });
        }
      )
      .subscribe();

    return () => {
      alive = false;
      supabase!.removeChannel(channel);
    };
  }, [active?.id, session?.user?.id]);

  async function auth() {
    if (!supabase) {
      setError('Не настроено подключение Supabase. Проверь файл .env.');
      return;
    }

    setError('');
    setNotice('');
    setBusy(true);

    try {
      if (mode === 'signup') {
        if (!username.trim() || !display.trim()) {
          throw new Error('Заполни имя и username.');
        }

        const cleanUsername = username
          .trim()
          .replace(/^@/, '')
          .toLowerCase();

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              username: cleanUsername,
              display_name: display.trim()
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          setNotice('Аккаунт успешно создан.');
        } else {
          setNotice('Аккаунт создан. Проверь почту, если требуется подтверждение.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;
      }
    } catch (e: any) {
      setError(e.message || 'Ошибка авторизации');
    } finally {
      setBusy(false);
    }
  }

  async function createChat() {
    if (!supabase || !session?.user || !newUser.trim()) return;

    setError('');
    setNotice('');
    setBusy(true);

    try {
      const cleanUsername = newUser
        .trim()
        .replace(/^@/, '')
        .toLowerCase();

      const { data: peer, error: peerError } = await supabase
        .from('profiles')
        .select('id,username,display_name,avatar_url')
        .eq('username', cleanUsername)
        .maybeSingle();

      if (peerError) throw peerError;
      if (!peer) {
        throw new Error('Пользователь с таким username не найден.');
      }

      if (peer.id === session.user.id) {
        throw new Error('Нельзя начать чат с самим собой.');
      }

      const { data: existing } = await supabase
        .from('conversation_members')
        .select('conversation_id, conversations(id,title,is_group,updated_at)')
        .eq('user_id', session.user.id);

      let found: Chat | null = null;

      for (const row of existing || []) {
        const { data: other } = await supabase
          .from('conversation_members')
          .select('user_id')
          .eq('conversation_id', row.conversation_id)
          .eq('user_id', peer.id)
          .maybeSingle();

        if (other) {
          const conversation = Array.isArray(row.conversations)
            ? row.conversations[0]
            : row.conversations;

          if (conversation) {
            found = { ...conversation, peer };
            break;
          }
        }
      }

      if (found) {
        setActive(found);
        setMobileChatOpen(true);
        setNewUser('');
        setShowAdd(false);
        return;
      }

      const { data: conversationId, error: chatError } = await supabase
        .rpc('create_direct_conversation', { peer_id: peer.id });

      if (chatError) throw chatError;

      const { data: conversation, error: conversationError } = await supabase
        .from('conversations')
        .select('id,title,is_group,updated_at')
        .eq('id', conversationId)
        .single();

      if (conversationError) throw conversationError;

      const newChat: Chat = { ...conversation, peer };

      setActive(newChat);
      setMobileChatOpen(true);
      setNewUser('');
      setShowAdd(false);

      await loadChats(session.user.id);
    } catch (e: any) {
      setError(e.message || 'Не удалось создать чат');
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage() {
    if (!supabase || !active || !session?.user) return;
    if (!draft.trim() && !selectedFile) return;

    setError('');
    setBusy(true);

    const body = draft.trim();
    const fileToSend = selectedFile;
    let attachmentPath: string | null = null;

    try {
      if (fileToSend) {
        if (fileToSend.size > 20 * 1024 * 1024) {
          throw new Error('Файл не должен превышать 20 МБ.');
        }

        const safeName = fileToSend.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        attachmentPath = `${active.id}/${session.user.id}/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('chat-files')
          .upload(attachmentPath, fileToSend);

        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase
        .from('messages')
        .insert({
          conversation_id: active.id,
          sender_id: session.user.id,
          body,
          attachment_url: attachmentPath,
          attachment_name: fileToSend?.name || null,
          attachment_type: fileToSend?.type || null,
          attachment_size: fileToSend?.size || null
        });

      if (insertError) throw insertError;

      setDraft('');
      setSelectedFile(null);
    } catch (e: any) {
      setError(e.message || 'Не удалось отправить сообщение.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;

    await supabase.auth.signOut();
    setProfile(null);
    setChats([]);
    setActive(null);
    setMessages([]);
    setMobileChatOpen(false);
  }

  function openProfileEditor() {
    setEditDisplay(profile?.display_name || '');
    setEditUsername(profile?.username || '');
    setAvatarFile(null);
    setAvatarPreview(profile?.avatar_url || '');
    setError('');
    setNotice('');
    setShowProfileEditor(true);
  }

  async function saveProfile() {
    if (!supabase || !session?.user) return;

    const cleanUsername = editUsername
      .trim()
      .replace(/^@/, '')
      .toLowerCase();

    const cleanDisplay = editDisplay.trim();

    if (!cleanDisplay || !cleanUsername) {
      setError('Заполни имя и username.');
      return;
    }

    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      setError('Username: от 3 до 24 символов, только латинские буквы, цифры и _.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      let avatarUrl = profile?.avatar_url || null;

      if (avatarFile) {
        if (!avatarFile.type.startsWith('image/')) {
          throw new Error('Выбери файл изображения.');
        }

        if (avatarFile.size > 5 * 1024 * 1024) {
          throw new Error('Размер фотографии не должен превышать 5 МБ.');
        }

        const extension = avatarFile.type.split('/')[1] || 'jpg';
        const filePath = `${session.user.id}/avatar-${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, avatarFile);

        if (uploadError) throw uploadError;

        const { data: publicUrl } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        avatarUrl = publicUrl.publicUrl;
      }

      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({
          display_name: cleanDisplay,
          username: cleanUsername,
          avatar_url: avatarUrl
        })
        .eq('id', session.user.id)
        .select('id,username,display_name,avatar_url')
        .single();

      if (updateError) throw updateError;

      setProfile(data);
      setAvatarFile(null);
      setAvatarPreview('');
      setShowProfileEditor(false);
      setNotice('Профиль успешно обновлён.');

      await loadChats(session.user.id);
    } catch (e: any) {
      if (e.code === '23505') {
        setError('Этот username уже занят.');
      } else {
        setError(e.message || 'Не удалось сохранить профиль.');
      }
    } finally {
      setBusy(false);
    }
  }

  function openChat(chat: Chat) {
    setActive(chat);
    setMobileChatOpen(true);
    setSelectedFile(null);
  }

  function formatFileSize(size?: number | null) {
    if (!size) return '';
    if (size < 1024) return `${size} Б`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} КБ`;
    return `${(size / (1024 * 1024)).toFixed(1)} МБ`;
  }

  const visibleChats = chats.filter((chat) => {
    const name = chat.peer?.display_name || chat.title || '';
    const username = chat.peer?.username || '';
    const query = search.toLowerCase();

    return name.toLowerCase().includes(query) ||
      username.toLowerCase().includes(query);
  });

  if (!supabase) {
    return (
      <div className="vc-auth-wrap">
        <style>{styles}</style>
        <div className="vc-auth-card">
          <div className="vc-brand"><MessageCircle /> ВладЧат</div>
          <h1>Подключение не настроено</h1>
          <p>Проверь Project URL и публичный ключ в файле .env.</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="vc-auth-wrap">
        <style>{styles}</style>
        <div className="vc-auth-card">
          <div className="vc-brand">
            <MessageCircle size={30} /> ВладЧат
          </div>

          <h1>{mode === 'login' ? 'С возвращением!' : 'Создать аккаунт'}</h1>
          <p>
            {mode === 'login'
              ? 'Войди, чтобы продолжить общение.'
              : 'Зарегистрируйся и начни общаться.'}
          </p>

          {mode === 'signup' && (
            <>
              <label>Твоё имя</label>
              <input
                className="vc-field"
                value={display}
                onChange={(e) => setDisplay(e.target.value)}
                placeholder="Как тебя зовут?"
              />

              <label>Username</label>
              <input
                className="vc-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Например, vlad2006"
              />
            </>
          )}

          <label>Электронная почта</label>
          <input
            className="vc-field"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@mail.com"
          />

          <label>Пароль</label>
          <input
            className="vc-field"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введи пароль"
            onKeyDown={(e) => {
              if (e.key === 'Enter') auth();
            }}
          />

          {error && <div className="vc-error">{error}</div>}
          {notice && <div className="vc-notice">{notice}</div>}

          <button className="vc-primary" onClick={auth} disabled={busy}>
            {busy ? 'Подожди...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>

          <button
            className="vc-switch"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
              setNotice('');
            }}
          >
            {mode === 'login'
              ? 'Нет аккаунта? Зарегистрироваться'
              : 'Уже есть аккаунт? Войти'}
          </button>
        </div>
      </div>
    );
  }

  const profileName =
    profile?.display_name ||
    session.user.user_metadata?.display_name ||
    'Пользователь';

  const profileUsername =
    profile?.username ||
    session.user.user_metadata?.username ||
    '';

  const activeName =
    active?.peer?.display_name ||
    active?.title ||
    'Личный чат';

  return (
    <>
      <style>{styles}</style>

      <div className={`vc-app ${mobileChatOpen ? 'vc-chat-open' : ''}`}>
        <aside className="vc-sidebar">
          <div className="vc-brand">
            <MessageCircle size={28} />
            ВладЧат
          </div>

          <div className="vc-search">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск чатов..."
            />
          </div>

          <div style={{ padding: '0 14px 12px' }}>
            <button
              className="vc-primary"
              style={{ margin: 0 }}
              onClick={() => {
                setShowAdd(!showAdd);
                setError('');
              }}
            >
              <Plus size={17} style={{ verticalAlign: 'middle', marginRight: 7 }} />
              Новый чат
            </button>
          </div>

          {showAdd && (
            <div className="vc-add-panel">
              <strong>Найти пользователя</strong>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createChat();
                }}
              >
                <input
                  className="vc-field"
                  value={newUser}
                  onChange={(e) => setNewUser(e.target.value)}
                  placeholder="@username"
                />
                <button type="submit" disabled={busy}>
                  {busy ? '...' : 'Найти'}
                </button>
              </form>
            </div>
          )}

          {error && <div className="vc-error">{error}</div>}

          <div className="vc-chat-list">
            {visibleChats.length === 0 ? (
              <div className="vc-empty-list">
                Здесь пока нет чатов.
                <br />
                Нажми «Новый чат», чтобы найти собеседника.
              </div>
            ) : (
              visibleChats.map((chat) => (
                <button
                  key={chat.id}
                  className={`vc-chat-item ${active?.id === chat.id ? 'active' : ''}`}
                  onClick={() => openChat(chat)}
                >
                  <div className="vc-avatar" style={{ overflow: 'hidden' }}>
                    {chat.peer?.avatar_url ? (
                      <img
                        src={chat.peer.avatar_url}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      (chat.peer?.display_name || chat.title || 'В')[0].toUpperCase()
                    )}
                  </div>

                  <div className="vc-chat-info">
                    <strong>{chat.peer?.display_name || chat.title || 'Личный чат'}</strong>
                    <small>
                      {chat.peer?.username
                        ? '@' + chat.peer.username
                        : 'Нажми, чтобы открыть переписку'}
                    </small>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="vc-profile">
            <div className="vc-avatar" style={{ overflow: 'hidden' }}>
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                profileName[0]?.toUpperCase() || 'В'
              )}
            </div>

            <div className="vc-profile-info">
              <strong>{profileName}</strong>
              <small>{profileUsername ? '@' + profileUsername : session.user.email}</small>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className="vc-icon-btn"
                onClick={openProfileEditor}
                title="Редактировать профиль"
              >
                <UserRound size={19} />
              </button>

              <button className="vc-icon-btn" onClick={signOut} title="Выйти">
                <LogOut size={19} />
              </button>
            </div>
          </div>
        </aside>

        <main className="vc-main">
          {active ? (
            <>
              <header className="vc-header">
                <button
                  className="vc-icon-btn vc-mobile-back"
                  onClick={() => setMobileChatOpen(false)}
                >
                  <ArrowLeft />
                </button>

                <div className="vc-avatar" style={{ overflow: 'hidden' }}>
                  {active.peer?.avatar_url ? (
                    <img
                      src={active.peer.avatar_url}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    (activeName[0] || 'В').toUpperCase()
                  )}
                </div>

                <div className="vc-header-info">
                  <strong>{activeName}</strong>
                  <small>
                    {active.peer?.username
                      ? '@' + active.peer.username
                      : 'ВладЧат'}
                  </small>
                </div>
              </header>

              <div className="vc-messages">
                {messages.length === 0 ? (
                  <div className="vc-center">
                    <div className="vc-center-inner">
                      <MessageCircle size={42} />
                      <p>Это начало вашей переписки. Отправь первое сообщение!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((message) => {
                    const mine = message.sender_id === session.user.id;

                    return (
                      <div
                        key={message.id}
                        className={`vc-message ${mine ? 'mine' : ''}`}
                      >
                        {message.body && <div>{message.body}</div>}

                        {message.attachment_url && (
                          <div style={{ marginTop: message.body ? '10px' : '0' }}>
                            {message.attachment_type?.startsWith('image/') ? (
                              message.signed_url ? (
                                <a
                                  href={message.signed_url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <img
                                    className="vc-attachment-image"
                                    src={message.signed_url}
                                    alt={message.attachment_name || 'Фотография'}
                                  />
                                </a>
                              ) : (
                                <span style={{ color: '#b9dcff', fontSize: '13px' }}>
                                  Не удалось загрузить фотографию
                                </span>
                              )
                            ) : (
                              message.signed_url ? (
                                <a
                                  className="vc-attachment-link"
                                  href={message.signed_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  download={message.attachment_name || undefined}
                                >
                                  <Paperclip size={17} />
                                  <span>
                                    {message.attachment_name || 'Открыть файл'}
                                    {message.attachment_size
                                      ? ` (${formatFileSize(message.attachment_size)})`
                                      : ''}
                                  </span>
                                </a>
                              ) : (
                                <span style={{ color: '#b9dcff', fontSize: '13px' }}>
                                  Не удалось открыть файл
                                </span>
                              )
                            )}
                          </div>
                        )}

                        <div className="vc-message-time">
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {error && <div className="vc-error">{error}</div>}

              <form
                className="vc-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >
                <label
                  className="vc-icon-btn"
                  title="Прикрепить файл"
                  style={{ cursor: 'pointer', flexShrink: 0 }}
                >
                  <Paperclip size={22} />
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setSelectedFile(file);
                      e.target.value = '';
                    }}
                  />
                </label>

                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Написать сообщение..."
                />

                {selectedFile && (
                  <div className="vc-file-preview">
                    <span title={selectedFile.name}>{selectedFile.name}</span>
                    <button
                      type="button"
                      className="vc-icon-btn"
                      title="Убрать файл"
                      onClick={() => setSelectedFile(null)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                <button
                  className="vc-send"
                  type="submit"
                  disabled={(!draft.trim() && !selectedFile) || busy}
                  title="Отправить"
                >
                  <Send size={20} />
                </button>
              </form>
            </>
          ) : (
            <div className="vc-center">
              <div className="vc-center-inner">
                <MessageCircle size={55} />
                <h2>ВладЧат</h2>
                <p>Выбери чат или найди пользователя по username, чтобы начать общение.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {showProfileEditor && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            style={{
              background: '#17212b',
              padding: '25px',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '400px',
              color: '#fff'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2>Мой профиль</h2>
              <button
                className="vc-icon-btn"
                onClick={() => setShowProfileEditor(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ textAlign: 'center', margin: '20px 0' }}>
              <div
                className="vc-avatar"
                style={{
                  width: '90px',
                  height: '90px',
                  margin: '0 auto 15px',
                  overflow: 'hidden'
                }}
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  editDisplay[0]?.toUpperCase() || 'В'
                )}
              </div>

              <label style={{ cursor: 'pointer', color: '#6ab3f3' }}>
                Изменить фотографию
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
            </div>

            <p>Имя</p>
            <input
              className="vc-field"
              value={editDisplay}
              onChange={(e) => setEditDisplay(e.target.value)}
              placeholder="Твоё имя"
              style={{ marginBottom: '12px' }}
            />

            <p>Username</p>
            <input
              className="vc-field"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              placeholder="username"
              style={{ marginBottom: '15px' }}
            />

            {error && <div className="vc-error">{error}</div>}

            <button
              className="vc-primary"
              style={{ marginTop: '10px' }}
              onClick={saveProfile}
              disabled={busy}
            >
              {busy ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
