# RAGfly TypeScript/JavaScript SDK

`@ragfly/sdk` 1.0.1 is the official TypeScript/JavaScript SDK of RAGfly
(RAG service). It speaks only the English REST `/v1` contract: each method calls
one `/v1` route, and three generic methods run any operation of the RAGfly app
that your key can run. It mirrors the [Python SDK](SDK.md) method for method,
and both run the same parity cases. Response fields, public catalog codes, enum
values, published schemas/defaults, validation details, and API-authored error
messages use English; organization-authored content keeps its original language.
Catalog identifiers use their stored English aliases, and unmapped internal
identifiers are never returned.

1.0.0 is the first stable release: a breaking change to the public methods only
ships in a new major version.

Source: [github.com/RAGfly/ragfly-typescript](https://github.com/RAGfly/ragfly-typescript).

## Install

```bash
npm install @ragfly/sdk
```

No runtime dependencies: the SDK uses the native `fetch`, so it runs on Node 18+,
browsers, Vercel Edge and Cloudflare Workers. The package is ESM only (`import`,
not `require`).

It exports `RAGfly`, `RAGflyError`, `CLIENT_HEADER` and `VERSION` (`"1.0.1"`),
plus the types `RAGflyOptions`, `Destination`, `SearchResult`, `Document`, `Chunk`,
`AskResponse`, `AgentContext`, `AgentLayer`, `AgentTool`, `FunctionProfile`,
`OperationKind`, `OperationSummary`, `OperationDetail`, `OperationResult` and
`Json`.

## Quick start

```ts
import { RAGfly } from "@ragfly/sdk";

const client = new RAGfly({ apiKey: process.env.RAGFLY_API_KEY! });

// Agentic RAG: RAGfly writes the answer
const reply = await client.ask({ question: "What is the renewal date?" });
console.log(reply.answer);

// Basic Retrieve: your code writes the answer
const result = await client.search({ query: "active maintenance contracts", limit: 5 });
for (const document of result.documents) {
  console.log(document.code, document.name, document.maxSimilarity);
  for (const chunk of document.chunks) {
    console.log("  p.", chunk.page, chunk.extra.similarity, chunk.text.slice(0, 80));
  }
}
```

Every method takes one options object with camelCase keys. The SDK sends the
snake_case names of the REST contract: `minSimilarity` goes out as
`min_similarity`.

### Client options

```ts
new RAGfly({ apiKey, baseUrl?, timeoutMs?, fetch? })
```

| Option | Default | Meaning |
|---|---|---|
| `apiKey` | required | RAGfly API key (`rf_...`). Without it the constructor throws `RAGflyError("apiKey is required")` |
| `baseUrl` | `"https://api.ragfly.ai"` | API root. Trailing `/` characters are dropped |
| `timeoutMs` | `60000` | Per-request timeout in milliseconds |
| `fetch` | `globalThis.fetch` | A `fetch` implementation, for tests or runtimes without a global one |

Every request carries `Authorization: Bearer <apiKey>`,
`Content-Type: application/json` and `X-RAGfly-Client: sdk-typescript` (the last
one is exported as `CLIENT_HEADER`). There is no connection to close.

`ask()` waits up to about 25 seconds. A longer answer comes back with
`status: "IN_PROGRESS"`, its `conversationId` and an empty `answer`: call
`getAnswer({ conversationId })` every few seconds until `status` is `COMPLETED`
(or `FAILED`). The question is charged once.

## Public methods

Every method returns a `Promise`. Methods written with `= {}` can be called
without an argument, and options you leave out are sent with the default shown
or not sent at all. `search`, `ask` and `agentContext` resolve to the camelCase
[models](#models) below, and the operation methods to the operation types. Every
other method resolves to the `/v1` JSON as it arrives (`Json`), with English
snake_case keys. The server checks the bounds noted under each table and answers
`422 VALIDATION_ERROR` outside them.

### Session and documents

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `session()` | — | `GET /v1/session` | `Json`: includes active workspace/area, effective area and authorized area root |
| `setActiveWorkspace({ workspaceCode })` | — | `POST /v1/session/active-workspace` | Set an authorized workspace; pass `null` to release the focus |
| `unsetActiveWorkspace()` | — | `DELETE /v1/session/active-workspace` | Release the workspace focus (same as `setActiveWorkspace({ workspaceCode: null })`) |
| `setActiveArea({ areaCode })` | — | `POST /v1/session/active-area` | Set an authorized area; pass `null` to release area focus |
| `listAreas({ workspaceCode?, parentCode?, query?, limit?, cursor? } = {})` | `limit: 50` | `GET /v1/areas` | Visible organizational areas |
| `listLocations({ workspaceCode?, parentCode?, query?, limit?, cursor? } = {})` | `limit: 50` | `GET /v1/locations` | Visible document folders, separate from organizational areas |
| `listDocuments({ status?, limit?, page?, locationCode? } = {})` | `limit: 20`, `page: 1` | `GET /v1/documents` | `Json`: paginated documents, optionally narrowed to a folder subtree |
| `getDocument({ documentCode })` | — | `GET /v1/documents/{document_code}` | `Json`: the document, with its `fs` block |
| `documentEdges({ documentCode, neighborLimit? })` | `neighborLimit: 50` | `GET /v1/documents/{document_code}/edges` | `Json`: `document`, `type_path`, `location_path`, `features`, `neighbors_two_hops` |

`status` takes an English document status such as `VECTORIZED` (the list is in
[MCP.md](MCP.md#document-status-values)). Bounds: `limit` 1–100, `page` 1 or
more, `neighborLimit` 1–500.

Workspace focus is stored with the API key on the server. A flexible key keeps its
selected workspace when you create another `RAGfly` client with the same key; pass
`null` to `setActiveWorkspace()` (or call `unsetActiveWorkspace()`) to release that focus. A fixed-workspace key cannot
change or release its workspace. Only an authenticated human session can issue API
keys; the SDK uses its key for `/v1` calls and does not mint keys.

### Search

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `search({ query, limit?, minSimilarity?, workspaceCode?, collectionId?, locationCode?, destination? })` | `limit: 10`, `minSimilarity: 0` | `POST /v1/documents/search` | [`SearchResult`](#models); `locationCode` only narrows this request; `destination` reads a published corpus (see [Published corpora](#published-corpora)) |
| `searchFiltered({ query, filter, limit?, minSimilarity?, workspaceCode?, collectionId?, locationCode? })` | — | `POST /v1/documents/search` | [`SearchResult`](#models); `filter` is an object with `document_types`, `attributes` and `characteristics`. Take its codes from `listDocumentTypes()` and `listCharacteristics()` |

- Hybrid search: vector and keyword results fused by rank into `rrfScore`. This is
  the Basic Retrieve: results are reranked, and `rerankScore` is `null` only when
  reranking was not available for that search.
- `query` cannot be empty (`400 INVALID_REQUEST`). `limit` (1–100) is the
  maximum number of documents. `minSimilarity` goes from 0 to 1. `workspaceCode`
  searches one of your own workspaces.
- With `minSimilarity` above 0, a document comes back only if its best chunk
  reaches that similarity. Keyword-only matches carry no similarity, so they are
  dropped.
- A chunk's similarity is `chunk.extra.similarity`; `extra` also carries
  `chunk_number`. Per document, `maxSimilarity` is its best chunk similarity,
  `null` when no chunk has one.
- `url` opens the document in the RAGfly web app, where the user needs a
  session. For a public web source it is the source's own URL.
- `location` and `fs` say where the original file lives. See
  [REST.md § File locations](REST.md#file-locations-fs).
- A search stores nothing. To keep its documents, see
  `saveSearchAsCollection()` under [Collections](#collections).

### Published corpora

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `listDestinations()` | — | `GET /v1/destinations` | `Json`: the published corpora, their regulatory areas, and whether reading them is enabled for your organization |
| `getAnsweringGuide({ module?, country? } = {})` | — | `GET /v1/answering-guide` | `Json`: how to answer from a corpus with your own model after `search` |

- `destination` in `search()` and `ask()` reads a published corpus instead of
  your own documents, for example `{ module: "regulation", country: "CL" }`. It
  also takes `workspaceCode` and `areaCode` to narrow it. Usage and
  conversations stay in your organization.
- An `ask` conversation is bound to its destination: continue it only with the
  same one (`409 CONVERSATION_DESTINATION_MISMATCH` otherwise).
- `getAnsweringGuide()` gives the rules of the application that owns the corpus
  (for example, how to treat dates and validity in regulation), then a check to
  run on every draft against the search results, with a second search when
  something is missing. Read it once before your first answer; it comes in the
  language of your account. `module` is `"regulation"` (with `country`, for
  example `"CL"`) or `"private"` for your own documents; left out, it is the
  corpus your searches read by default.

```ts
const guide = await client.getAnsweringGuide({ module: "regulation", country: "CL" });
const chile = { module: "regulation", country: "CL" } as const;
const result = await client.search({ query: "minimum notice for a shareholders meeting", destination: chile });
```

### Public URL ingestion

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `ingestPublicUrl({ url, idempotencyKey, workspaceCode?, confirmPublicContent? })` | — | `POST /v1/documents/public-url` | `Json`: `process_code`, `status` (`PENDING`, `IN_PROGRESS`, `COMPLETED` or `ERROR`), `document_code` when known, `idempotent` |
| `publicUrlIngestionStatus({ processCode })` | — | `GET /v1/documents/public-url/{process_code}` | `Json`: the same fields, without fetching the URL again |

- `ingestPublicUrl()` downloads and ingests one HTTPS document that anyone can
  open without credentials. The indexed copy stays in your organization and
  workspace. It needs document upload permission, and `workspaceCode` must be
  the active workspace.
- `idempotencyKey` travels in the `Idempotency-Key` header. Repeating a key
  returns the same ingestion (`idempotent: true`). The URL is not refreshed
  automatically: send a new key to fetch it again.
- `confirmPublicContent` is deprecated and ignored.

### Collections

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `listCollections({ limit? } = {})` | `limit: 20` | `GET /v1/collections` | `Json`: `collections`, `total` |
| `getCollection({ collectionId, documentLimit? })` | `documentLimit: 20` | `GET /v1/collections/{collection_id}` | `Json`: `collection`, `documents`, `total_documents` |
| `refreshCollection({ collectionId })` | — | `POST /v1/collections/{collection_id}/refresh` | `Json`: the collection |
| `saveCollection({ collectionId })` | — | `POST /v1/collections/{collection_id}/save` | `Json`: the collection |
| `composeCollections({ operation, collectionIdA, collectionIdB, name?, collectionType? })` | `name: ""`, `collectionType: "TEMPORARY"` | `POST /v1/collections/compose` | `Json`: the new collection |
| `readCollection({ collectionId, resolution?, query?, limit? })` | `resolution: "manifest"`, `query: ""`, `limit: 50` | `POST /v1/collections/{collection_id}/read` | `Json`: `resolution`, `total`, `items` |
| `saveSearchAsCollection({ query, maxDocuments?, name?, collectionType?, collectionId?, filter?, locationCode? })` | — | `POST /v1/collections/from-search` | `Json`: the new collection, or `created: false` when the search had no candidates |

`refreshCollection` re-materializes a collection and `saveCollection` turns a `TEMPORARY`
collection into a `SAVED` one. In `composeCollections`, `operation` is `union`, `intersection`,
`difference` or `symmetric_difference`, and `collectionType` is `TEMPORARY` or `SAVED`.
In `readCollection`, `resolution` is `count`, `manifest`, `chunks` or `text`, and
`chunks` needs a `query`. Other values answer `400 INVALID_REQUEST`. Bounds:
`limit` 1–200 in `listCollections`, `documentLimit` 1–200, `limit` 1–500 in
`readCollection`.

`saveSearchAsCollection()` runs the search again and keeps its candidate
documents as a new collection of the active workspace; call it only when the
person wants to keep that set. Only documents you can see are saved. The
collection is a snapshot with no criterion, so `refreshCollection()` does not
apply to it. `maxDocuments` goes from 1 to 200 (server default 100), `name`
defaults to the query, and `collectionType` is `SAVED` (default) or
`TEMPORARY`. `collectionId`, `filter` and `locationCode` narrow the search as in
`searchFiltered()`.

### Queue and runs

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `queue({ process?, status?, limit? } = {})` | `limit: 20` | `GET /v1/queue` | `Json`: `items`, `total` |
| `listRuns({ limit? } = {})` | `limit: 10` | `GET /v1/runs` | `Json`: `runs` |

`process` is a process type code. `status` is `PENDING`, `IN_PROGRESS`,
`COMPLETED`, `ERROR` or `WAITING`. Bounds: `limit` 1–200 in `queue` and 1–100 in
`listRuns`.

### Catalog and skills

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `catalog({ type? } = {})` | `type: "ALL"` | `GET /v1/catalog` | `Json`: `functions`, `skills`, `total_functions`, `total_skills` |
| `listDocumentTypes({ workspaceCode? } = {})` | — | `GET /v1/catalog/document-types` | `Json`: `document_types` (each with `code`, `name`, `parent_code`), the codes `filter.document_types` takes |
| `listCharacteristics({ documentTypes?, workspaceCode? } = {})` | — | `GET /v1/catalog/characteristics` | `Json`: `characteristics` (each with `category_code`, `code`), for those types and their more specific ones |
| `getFunction({ functionCode })` | — | `GET /v1/functions/{function_code}` | `Json`: `code`, `name`, `alias`, `description`, `summary`, `url`, `documentation`, `behaviors`, `operations` |
| `listSkills()` | — | `GET /v1/skills` | `Json`: `skills` |
| `getSkill({ skillCode })` | — | `GET /v1/skills/{skill_code}` | `Json`: the skill |
| `runSkill({ skillCode, collectionId?, documentCode? })` | — | `POST /v1/skills/{skill_code}/run` | `Json`: the queued run |

`type` is `ALL`, `FUNCTIONS` or `SKILLS`; any other value is read as `ALL`.
`listSkills()` returns the same list as the `skills` of `catalog()`.
`getSkill()` includes the prompt and the model only when the key's role
administers skills. `runSkill()` needs `collectionId` or `documentCode`
(`400 INVALID_REQUEST` when neither is given).

### Ask and agent

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `ask({ question, conversationId?, functionCode?, locationCode?, mode?, destination? })` | `functionCode: "CHAT-USER"` | `POST /v1/ask` | [`AskResponse`](#models); `locationCode` narrows only this request; `destination` answers from a published corpus. `mode: "help"` answers questions about RAGfly itself (how to use or integrate it) with no links to web screens; it does not search your documents |
| `agentContext({ functionProfile? } = {})` | `functionProfile: "user_chat"` | `GET /v1/agent/context` | [`AgentContext`](#models) |
| `runAgentTool({ publicName, arguments, functionProfile? })` | `functionProfile: "user_chat"` | `POST /v1/agent/tools/{public_name}` | `unknown`: the tool's JSON result |

- `ask()` retrieves and generates the answer. There is no streaming. Its
  `status` is `COMPLETED`, or `IN_PROGRESS` when the answer takes longer than
  about 25 seconds: then `answer` is empty and `getAnswer()` returns it later.
  To continue a conversation, pass the `conversationId` you got back.
  `functionCode` is the interface function, which sets the conversation's LLM
  model; it is used when the call opens a new conversation.
- `functionProfile` is a `FunctionProfile`: `"user_chat"` or `"support_chat"`.
- `runAgentTool()` runs one of the tools that `agentContext()` lists. Tool names
  are stable English public identifiers; catalog-backed names derive from the
  catalog's `*_en` aliases. The available tools and argument schemas vary by
  identity and profile, so read them from `agentContext()` at run time and pass
  `publicName` unchanged
  ([REST.md § Agent context](REST.md#agent-context-and-agent-tools)).

### Organization

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `getOrganization({ workspaceCode? } = {})` | — | `GET /v1/organization` | `Json`: `group`, `workspace`, `missing` |
| `updateOrganization({ groupDescription?, groupSystemPrompt?, workspaceDescription?, workspaceSystemPrompt?, workspaceCode? })` | — | `PUT /v1/organization` | `Json`: `group`, `workspace`, `missing`, `applied` |
| `draftOrganization({ sourceText?, workspaceCode? } = {})` | `sourceText: ""` | `POST /v1/organization/draft` | `Json`: `generated`, `group`, `workspace`, `notice` |

`updateOrganization()` needs an options object and writes only the fields you
pass. `draftOrganization()` proposes the texts from your `sourceText` and saves
nothing. Why these texts matter:
[REST.md § Set up your organization first](REST.md#set-up-your-organization-first).

### Usage, conversations and processes

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `getUsage()` | — | `GET /v1/usage` | `Json`: the plan (`plan_code`, `period_start`, `period_end`, …) and `quotas` |
| `listConversations({ functionCode?, limit? } = {})` | `limit: 50` | `GET /v1/conversations` | `Json`: `conversations`, `total` |
| `getAnswer({ conversationId })` | — | `GET /v1/conversations/{conversation_id}/answer` | `Json`: the answer to the last question; `status` is `COMPLETED` (with `answer`), `IN_PROGRESS`, `FAILED` or `NO_QUESTION`. Reading it uses no quota |
| `deleteConversation({ conversationId })` | — | `DELETE /v1/conversations/{conversation_id}` | `unknown`: `deleted`, `conversation_id` |
| `listProcesses({ status?, processType?, category?, mine?, onlyOpen?, limit?, page? } = {})` | `limit: 20`, `page: 1` | `GET /v1/processes` | `Json`: `processes`, `total`, `page`, `limit` |
| `getProcess({ processCode })` | — | `GET /v1/processes/{process_code}` | `Json`: the process |
| `updateProcess({ processCode, status?, priority?, name?, description?, comments?, assignedTo?, dueAt?, finishedAt?, cost? })` | — | `PATCH /v1/processes/{process_code}` | `Json`: the updated process |

`mine: true` keeps the processes created by or assigned to the caller.
`updateProcess()` writes only the fields you pass; with none, the API answers
`400 INVALID_REQUEST`. Bounds: `limit` 1–200 in both lists, `page` 1 or more.

### Operations executor

| Method | Defaults | Route | Resolves to |
|---|---|---|---|
| `listOperations()` | — | `GET /v1/operations` | `{ operations: OperationSummary[]; total: number }` |
| `getOperation({ code })` | — | `GET /v1/operations/{code}` | `OperationDetail` |
| `runOperation({ code, input?, confirm? })` | `input: {}`, `confirm: false` | `POST /v1/operations/{code}:execute` | `OperationResult` |

These three run the operations behind the screens of the RAGfly app, with the
same permissions and audit as the web app. Use them for anything that has no
named route above. `kind` is `read`, `write` or `write_confirm`. A
`write_confirm` operation runs only with `confirm: true`. Without it nothing
runs, and the result carries `executed: false`, `confirm_required: true` and a
`preview` of the input.

```ts
const { operations } = await client.listOperations();                        // what this key can run
const detail = await client.getOperation({ code: "document_types.update" }); // input_schema / output_schema

await client.runOperation({ code: "document_types.update", input: { code: "TDOC_...", name: "Invoices" } });

const preview = await client.runOperation({ code: "document_types.delete", input: { code: "TDOC_..." } });
// preview.executed === false: nothing ran
await client.runOperation({ code: "document_types.delete", input: { code: "TDOC_..." }, confirm: true });
```

Input fields, validation details and catalog values inside `input` and `result`:
[REST.md § Discover what a key can do](REST.md#discover-what-a-key-can-do--v1operations).

## Models

```ts
type Json = Record<string, unknown>;

interface Chunk {
  text: string;
  page?: number | null;
  extra: Json;
  openUrl?: string | null;
}

interface Document {
  code: string | null;
  name: string | null;
  summary?: string | null;
  location?: string | null;
  url?: string | null;
  rrfScore?: number | null;
  maxSimilarity?: number | null;
  rerankScore?: number | null;
  fs?: Json | null;
  chunks: Chunk[];
  extra: Json;
}

interface SearchResult {
  query: string;
  totalDocuments: number;
  totalChunks: number;
  durationMs?: number | null;
  documents: Document[];
  answeringGuideReminder?: string | null;
  extra: Json;
}

interface AskResponse {
  answer: string;
  conversationId: number | null;
  status: string;
  extra: Json;
}

interface AgentLayer {
  code: string;
  name: string;
  sha256: string;
}

interface AgentTool {
  operation: string;
  publicName: string;
  inputSchema: Json;
  readOnly: boolean;
}

type FunctionProfile = "user_chat" | "support_chat";

interface AgentContext {
  functionProfile: FunctionProfile;
  systemPrompt: string;
  systemPromptHash: string;
  layers: AgentLayer[];
  identity: Json;
  tools: AgentTool[];
  limits: Record<string, number>;
}

type OperationKind = "read" | "write" | "write_confirm";

interface OperationSummary {
  code: string;
  kind: OperationKind;
  confirm_required: boolean;
  functions: string[];
}

interface OperationDetail extends OperationSummary {
  input_schema: Json;
  output_schema: Json | null;
}

interface OperationResult {
  code: string;
  kind: OperationKind;
  executed: boolean;
  confirm_required?: boolean;
  preview?: Json;
  result?: unknown;
}
```

| Field | What it carries |
|---|---|
| `Chunk.page` | Page number, `null` when the source has no pages |
| `Chunk.extra` | `similarity` (this chunk's score) and `chunk_number`, as the API sends them |
| `Chunk.openUrl` | Opens the original at this chunk (web viewer, or the public original with `#page=N`): use it as the citation link |
| `Document.rrfScore` | The document's hybrid rank |
| `Document.maxSimilarity` | Best chunk similarity, `null` when no chunk has one |
| `Document.rerankScore` | The reranker's score; `null` only when reranking was not available for that search |
| `Document.url` | Opens the document in the RAGfly web app (session needed); for a public web source, the source URL |
| `Document.fs` | How to open the original file, in `fs.how_to_open` (snake_case, as the API sends it) |
| `Document.extra` | The other fields of the document as the API sends them, such as `validity` and `original_rerank_score` (see below) |
| `SearchResult.query` | The query you passed, set by the client |
| `SearchResult.answeringGuideReminder` | On a published corpus: read `getAnsweringGuide()` once and check each draft against these results. `null` on your own documents |
| `SearchResult.extra` | The other fields of the search response: `destination`, `coverage`, `validity_period` and `candidate_overview` (see below) |
| `AskResponse.extra` | The other fields of the `/v1/ask` response: `message_id` and `user_message_id` |
| `AskResponse.status` | `COMPLETED` (`answer` is filled) or `IN_PROGRESS` (`answer` is empty; read it with `getAnswer()`) |
| `AgentContext.identity` | `user_alias`, `group`, `workspace`, `area`, `active_area`, `effective_area`, `authorized_area_root`, `area_focus_is_explicit`, `profile`; role identifiers are not exposed |
| `AgentContext.limits` | `max_iterations`, `max_retrieval_calls`, `timeout_seconds` |

When the corpus tracks validity, `document.extra.validity` says whether the
document applies in the period the query asks about (no date means today;
`result.extra.validity_period` says which). `NOT_VALID` means it did not apply
then, with `not_valid_reason` (for example `NO_LONGER_IN_FORCE`): do not present
it as the rule of that period. With `destination`, `result.extra.coverage` lists
the areas of the corpus you read and their document counts; if the question is
about one that is missing, say the corpus does not cover it.
`result.extra.candidate_overview` summarizes every candidate considered, by
document type, modified year, language and location, so you can refine with
`filter` or `locationCode`.

Other `validity` values: `PENDING_PUBLICATION` is a preliminary text (approved,
not yet published), never the applicable rule; `pending_amendments` on a valid
document lists such texts that would change it. `SUPERSEDED` is a preliminary
that was already published (`published_as`) or dropped. `not_valid_reason`
`NOT_YET_IN_FORCE` means published but starting later: name it as the upcoming
change with its date. `version_after_period` means the stored wording is newer
than the period asked about. `superseded_on` marks an earlier version of a
modified document, replaced by `superseded_by`. A document with no start date on
record applies from always, and one with no end date applies until today.

The SDK maps search, ask and agent-context fields to camelCase. The nested JSON
it passes through (`extra`, `fs`, `identity`, `limits`) and the operation types
keep the API's snake_case keys. It drops the `schema_version` field of
`/v1/agent/context`.

## Errors

Any response with HTTP status 400 or higher throws `RAGflyError`:

```ts
import { RAGflyError } from "@ragfly/sdk";

try {
  await client.getDocument({ documentCode: "DOES-NOT-EXIST" });
} catch (err) {
  if (err instanceof RAGflyError) {
    console.error(err.statusCode, err.code, err.message, err.details);
    // 404 NOT_FOUND The requested resource was not found. {}
  }
}
```

`RAGflyError` extends `Error`, and its `name` is `"RAGflyError"`.

| Property | Where it comes from |
|---|---|
| `message` | The envelope's `message`. The documented `/v1` contract always supplies the fixed English envelope; if a custom endpoint or intermediary violates it, the SDK may fall back to its response text |
| `statusCode` | The HTTP status; `undefined` when there was no response |
| `code` | The envelope's public `code`, `undefined` when the body has none |
| `details` | The envelope's `details`, `{}` when absent |

`/v1` answers every error with the public envelope
`{ code, message, details, request_id }`. The SDK reads `code`, `message` and
`details`; it does not keep `request_id`. The server fills `request_id` by
echoing the request's `X-Request-Id` header, and the SDK does not send one.

| HTTP status | `code` |
|---|---|
| 400 | `INVALID_REQUEST`; `INVALID_CONTEXT` when an active workspace or `workspace_code` is required; `INVALID_DESTINATION` when `destination` is malformed |
| 401 | `UNAUTHORIZED` |
| 402 | `QUOTA_EXCEEDED`: the plan quota for the operation is used up |
| 403 | `FORBIDDEN`; `PUBLIC_READ_DISABLED` when reading that published corpus is not enabled for your organization |
| 404 | `NOT_FOUND`; `DESTINATION_NOT_FOUND` when no published corpus matches `destination` |
| 409 | `CONFLICT`; `CONTEXT_CONFLICT` when a saved area scope no longer matches current permissions; `CONVERSATION_DESTINATION_MISMATCH` when a conversation continues with another destination |
| 422 | `VALIDATION_ERROR` |
| 429 | `RATE_LIMITED` |
| 500, and any status not listed | `INTERNAL_ERROR` |

- `message` is a fixed English sentence per code, not the specific cause, and
  `details` is usually `{}`. The operations executor fills `details` on `422`
  with `missing_fields`, `unknown_field_count` or the mapped `fields`; unknown
  request keys are never echoed.
- A response the API cannot represent without leaking internals fails closed
  with HTTP 500 and the code `PUBLIC_CODE_MAPPING_MISSING` or
  `PUBLIC_FIELD_MAPPING_MISSING`.
- A document or process outside your scope answers `404`, the same as one that
  does not exist.
- `RAGflyError` without `statusCode`: the constructor without `apiKey`
  (`"apiKey is required"`) or with no `fetch` available, and a request that
  passes `timeoutMs` (`"Timeout after <timeoutMs>ms"`). Other network failures
  are not wrapped: they reach you as `fetch` throws them.

## Authentication

```ts
import { RAGfly } from "@ragfly/sdk";

const client = new RAGfly({ apiKey: process.env.RAGFLY_API_KEY! });
console.log(await client.session()); // identity and active workspace
```

- The key travels as `Authorization: Bearer <apiKey>` on every request.
- An API key only works on `/v1` routes: any other route answers `403` to it.
  Every method of this SDK calls a `/v1` route.
- A signed-in person creates and revokes API keys in the RAGfly web app (API
  Keys). An API key cannot create or revoke keys.
- The key acts with its owner's permissions: a route its role does not reach
  answers `403 FORBIDDEN`. More in [REST.md § Authentication](REST.md#authentication).
- In browser code the key is visible to anyone who loads the page. Keep
  long-lived keys on a server.

## See also

- [REST.md](REST.md): the HTTP contract behind every method.
- [SDK.md](SDK.md): the Python SDK, with the same surface.
- [MCP.md](MCP.md): the same capabilities as MCP tools, and the `fs` rules.
