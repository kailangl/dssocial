import { useState } from "react";
import { Camera, CheckCircle, Lock, Mail, Pencil, ShieldCheck, User, X } from "lucide-react";
import { toast } from "sonner";
import { Panel, SectionTitle } from "@/components/ui-kit";
import { useProfile } from "@/lib/profile";
import { errorMessage, formatDate } from "@/lib/format";
import { authService } from "@/services/authService";

const fieldClass =
  "w-full rounded-xl border border-input bg-surface-2/60 px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60";

export function ProfilePage() {
  const { profile, initials, updateProfile } = useProfile();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarSaving, setAvatarSaving] = useState(false);

  const startEdit = () => {
    setName(profile.name);
    setEmail(profile.email);
    setErrors({});
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setErrors({});
  };

  const save = async () => {
    const next: { name?: string; email?: string } = {};
    if (name.trim().length < 3) next.name = "Informe um nome com pelo menos 3 caracteres.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Informe um e-mail válido.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      setEditing(false);
      toast.success("Perfil atualizado com sucesso.");
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível atualizar o perfil."));
    } finally {
      setSaving(false);
    }
  };

  const saveAvatar = async (url: string | null) => {
    if (url !== null && !url.toLowerCase().startsWith("https://")) {
      toast.error("Informe um link de imagem iniciado por https://");
      return;
    }
    setAvatarSaving(true);
    try {
      await updateProfile({ avatar: url });
      setAvatarUrl("");
      toast.success(url ? "Foto atualizada." : "Foto removida.");
    } catch (err) {
      toast.error(errorMessage(err, "Não foi possível atualizar a foto."));
    } finally {
      setAvatarSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Meu Perfil</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visualize e atualize seus dados na plataforma.
        </p>
      </div>

      <Panel className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={`Foto de perfil de ${profile.name}`}
              className="size-16 shrink-0 rounded-2xl object-cover sm:size-20"
            />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-purple text-xl font-bold text-primary-foreground sm:size-20 sm:text-2xl">
              {initials}
            </span>
          )}
          <div className="min-w-0 space-y-1.5">
            <h2 className="truncate text-xl font-semibold">{profile.name}</h2>
            <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{profile.email}</span>
            </p>
            {profile.joinedAt ? (
              <p className="text-xs text-muted-foreground">
                Membro desde {formatDate(profile.joinedAt)}
              </p>
            ) : null}
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">
              <CheckCircle className="size-3.5" /> Conta ativa
            </span>
          </div>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={startEdit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light lg:justify-self-end"
          >
            <Pencil className="size-4" strokeWidth={1.75} /> Editar perfil
          </button>
        ) : null}
      </Panel>

      <section className="grid gap-6 xl:grid-cols-2">
        <div>
          <SectionTitle
            title="Informações pessoais"
            subtitle="Nome e e-mail usados na plataforma"
          />
          <Panel className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Nome completo
              </label>
              {editing ? (
                <>
                  <input
                    className={fieldClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                  />
                  {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
                </>
              ) : (
                <p className="flex items-center gap-2 text-sm">
                  <User className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  <span className="truncate">{profile.name}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                E-mail
              </label>
              {editing ? (
                <>
                  <input
                    className={fieldClass}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    inputMode="email"
                  />
                  {errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}
                </>
              ) : (
                <p className="flex items-center gap-2 text-sm">
                  <Mail className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  <span className="truncate">{profile.email}</span>
                </p>
              )}
            </div>

            {editing ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light"
                >
                  <CheckCircle className="size-4" strokeWidth={1.75} />{" "}
                  {saving ? "Salvando..." : "Salvar alterações"}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-4" strokeWidth={1.75} /> Cancelar
                </button>
              </div>
            ) : null}
          </Panel>
        </div>

        <div className="space-y-6">
          <div>
            <SectionTitle
              title="Foto de perfil"
              subtitle="Cole o link (https) de uma imagem quadrada"
            />
            <Panel className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt="Pré-visualização da foto de perfil"
                  className="size-14 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-purple text-base font-bold text-primary-foreground">
                  {initials}
                </span>
              )}
              <div className="min-w-0 space-y-2">
                <input
                  className={fieldClass}
                  type="url"
                  inputMode="url"
                  placeholder="https://exemplo.com/minha-foto.jpg"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={avatarSaving || !avatarUrl.trim()}
                    onClick={() => void saveAvatar(avatarUrl.trim())}
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-primary/50 hover:text-primary-light"
                  >
                    <Camera className="size-3.5" strokeWidth={1.75} /> Salvar foto
                  </button>
                  {profile.avatar ? (
                    <button
                      type="button"
                      disabled={avatarSaving}
                      onClick={() => void saveAvatar(null)}
                      className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-destructive"
                    >
                      Remover
                    </button>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  O envio de arquivos ainda não está disponível; use um link público da imagem.
                </p>
              </div>
            </Panel>
          </div>

          <div>
            <SectionTitle title="Segurança" subtitle="Alterar senha de acesso" />
            <PasswordForm />
          </div>
        </div>
      </section>
    </div>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!current || !next || !confirm) {
      setError("Preencha todos os campos.");
      return;
    }
    if (next.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (next !== confirm) {
      setError("A confirmação não corresponde à nova senha.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await authService.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success("Senha atualizada com sucesso.");
    } catch (err) {
      setError(errorMessage(err, "Não foi possível alterar a senha."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0 text-primary-light" strokeWidth={1.75} />
        Use uma senha forte, com letras, números e símbolos.
      </div>
      <input
        className={fieldClass}
        type="password"
        placeholder="Senha atual"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
      />
      <input
        className={fieldClass}
        type="password"
        placeholder="Nova senha"
        value={next}
        onChange={(e) => setNext(e.target.value)}
      />
      <input
        className={fieldClass}
        type="password"
        placeholder="Confirmar nova senha"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <button
        type="button"
        disabled={saving}
        onClick={() => void submit()}
        className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary-light"
      >
        <Lock className="size-4" strokeWidth={1.75} />{" "}
        {saving ? "Atualizando..." : "Atualizar senha"}
      </button>
    </Panel>
  );
}
