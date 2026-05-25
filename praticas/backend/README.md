# Pomodoro API — Backend Express + Prisma + MySQL

API REST para o projeto Pomodoro (Chronos), desenvolvida com Express, Prisma ORM e MySQL.

---

## Pré-requisitos

- Node.js 18+
- MySQL rodando localmente (porta 3306)
- Banco de dados `pomodoro_db` criado

```sql
CREATE DATABASE pomodoro_db;
```

---

## Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com seu usuário/senha do MySQL se necessário

# 3. Rodar migration (cria as tabelas no banco)
npx prisma migrate dev --name init

# 4. Iniciar servidor em modo desenvolvimento
npm run dev
```

A API estará disponível em `http://localhost:3333`.

---

## Endpoints

| Método | Rota                        | Descrição                        |
|--------|-----------------------------|----------------------------------|
| GET    | /health                     | Verifica se a API está no ar     |
| GET    | /settings                   | Retorna configurações (ou cria defaults) |
| PUT    | /settings                   | Atualiza configurações           |
| GET    | /tasks                      | Lista todas as tasks             |
| POST   | /tasks                      | Cria uma nova task               |
| PATCH  | /tasks/:id/complete         | Marca task como concluída        |
| PATCH  | /tasks/:id/interrupt        | Marca task como interrompida     |
| DELETE | /tasks                      | Apaga todo o histórico           |

---

## Exemplos de payload

### PUT /settings
```json
{
  "workTime": 25,
  "shortBreakTime": 5,
  "longBreakTime": 15
}
```

### POST /tasks
```json
{
  "id": "abc123",
  "name": "Estudar TypeScript",
  "duration": 25,
  "type": "workTime",
  "startDate": 1714000000000
}
```

### PATCH /tasks/:id/complete
```json
{
  "completeDate": 1714001500000
}
```

### PATCH /tasks/:id/interrupt
```json
{
  "interruptDate": 1714001200000
}
```

---

## Scripts disponíveis

| Comando              | Descrição                            |
|----------------------|--------------------------------------|
| `npm run dev`        | Inicia em modo dev com hot-reload    |
| `npm run build`      | Compila TypeScript para `dist/`      |
| `npm start`          | Inicia versão compilada              |
| `npm run prisma:migrate` | Roda migrations do banco         |
| `npm run prisma:studio`  | Abre Prisma Studio (GUI do banco) |

---

## Estrutura do projeto

```
pomodoro-api/
  prisma/
    schema.prisma       # Modelos do banco (Settings, Task)
  src/
    lib/
      prisma.ts         # Instância singleton do PrismaClient
    routes/
      settings.routes.ts
      tasks.routes.ts
    app.ts              # Configuração do Express
    server.ts           # Ponto de entrada
  .env                  # Variáveis de ambiente (não commitar)
  .env.example          # Template do .env
  package.json
  tsconfig.json
```
