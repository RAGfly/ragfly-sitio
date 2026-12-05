# RAGfly Python SDK

`ragfly` 1.0.1 is the official Python SDK of RAGfly (RAG service). It speaks only
the English REST `/v1` contract: each method calls one `/v1` route, and three
generic methods run any operation of the RAGfly app that your key can run.
Methods, parameters, response fields, public catalog codes, enum values,
published schemas/defaults, validation details, and API-authored error messages
use English. Catalog identifiers use their stored English aliases; unmapped
internal identifiers are never returned. Document content and other
organization-authored text keep their original language.

1.0.0 is the first stable release: a breaking change to the public methods only
ships in a new major version.

Source: [github.com/RAGfly/ragfly-python](https://github.com/RAGfly/ragfly-python).

## Install

```bash
pip install ragfly
```

Python 3.10 or later. The only dependency is `httpx` (0.27 or later).

The package exports `RAGfly`, `RAGflyError`, `SearchResult`, `AskResponse`,
`Document`, `Chunk`, `AgentContext` and `AgentLayer`. `ragfly.__version__` is
`"1.0.1"`.

## Quick start

```python
from ragfly import RAGfly

with RAGfly(api_key="rf_...") as client:
    # Agentic RAG: RAGfly writes the answer
    reply = client.ask("What is the renewal date?")
    print(reply.answer)

    # Basic Retrieve: your code writes the answer
    result = client.search("active maintenance contracts", limit=5)
    for document in result.documents:
        print(document.code, document.name, document.max_similarity)
        for chunk in document.chunks:
            print("  p.", chunk.page, chunk.extra.get("similarity"), chunk.text[:80])
```

### Client options

```python
RAGfly(api_key, base_url="https://api.ragfly.ai", timeout=60.0, *, transport=None)
```

| Parameter | Default | Meaning |
|---|---|---|
| `api_key` | required | RAGfly API key (`rf_...`) |
| `base_url` | `"https://api.ragfly.ai"` | API root. A trailing `/` is dropped |
| `timeout` | `60.0` | Seconds for read, write and pool waits. The connect timeout is fixed at 10 s |
| `transport` | `None` | Optional `httpx.BaseTransport`, for example `httpx.MockTransport` in tests |

Every request carries `Authorization: Bearer <api_key>` and
`X-RAGfly-Client: sdk-python`. The client keeps one `httpx.Client` open: use it
in a `with` block or call `close()`.

`ask()` waits up to about 25 seconds. A longer answer comes back with
`status="IN_PROGRESS"`, its `conversation_id` and an empty `answer`: call
`get_answer(conversation_id)` every few seconds until `status` is `COMPLETED`
(or `FAILED`). The question is charged once.

## Public methods

Each method calls exactly one `/v1` route. Parameters after `*` are
keyword-only, and parameters left as `None` are not sent. `search`, `ask` and
`agent_context` return the [models](#models) below. Every other method returns
the `/v1` JSON as it arrives, with English snake_case keys. The server checks the
bounds noted under each table and answers `422 VALIDATION_ERROR` outside them.

### Session and documents

| Method | Route | Returns |
|---|---|---|
| `session()` | `GET /v1/session` | `dict`: includes active workspace/area, effective area and authorized area root; role identifiers are not exposed |
| `set_active_workspace(workspace_code)` | `POST /v1/session/active-workspace` | Set an authorized workspace; pass `None` to release the focus |
| `unset_active_workspace()` | `DELETE /v1/session/active-workspace` | Release the workspace focus (same as `set_active_workspace(None)`) |
| `set_active_area(area_code)` | `POST /v1/session/active-area` | Set an authorized area; pass `None` to release area focus |
| `list_areas(*, workspace_code=None, parent_code=None, query=None, limit=50, cursor=None)` | `GET /v1/areas` | Visible areas and next-page cursor |
| `list_locations(*, workspace_code=None, parent_code=None, query=None, limit=50, cursor=None)` | `GET /v1/locations` | Visible document folders and next-page cursor |
| `list_documents(*, status=None, limit=20, page=1, location_code=None)` | `GET /v1/documents` | `dict`: `documents` (each with its `fs` block), `total`, `page`, `limit` |
| `get_document(document_code)` | `GET /v1/documents/{document_code}` | `dict`: the document, with its `fs` block |
| `document_edges(document_code, *, neighbor_limit=50)` | `GET /v1/documents/{document_code}/edges` | `dict`: `document`, `type_path`, `location_path`, `features`, `neighbors_two_hops` |

`status` takes an English document status such as `VECTORIZED` (the list is in
[MCP.md](MCP.md#document-status-values)). Bounds: `limit` 1–100, `page` 1 or
more, `neighbor_limit` 1–500.

Workspace focus is stored with the API key on the server. A flexible key keeps its
selected workspace when you create another `RAGfly` client with the same key; pass
`None` to `set_active_workspace()` (or call `unset_active_workspace()`) to release that focus. A fixed-workspace key cannot
change or release its workspace. Only an authenticated human session can issue API
keys; the SDK uses its key for `/v1` calls and does not mint keys.

### Search

| Method | Route | Returns |
|---|---|---|
| `search(query, *, limit=10, min_similarity=0.0, workspace_code=None, collection_id=None, location_code=None, destination=None)` | `POST /v1/documents/search` | [`SearchResult`](#models); `location_code` narrows this request to a visible folder subtree; `destination` reads a published corpus (see [Published corpora](#published-corpora)) |
| `search_filtered(query, *, filter, limit=None, min_similarity=None, workspace_code=None, collection_id=None, location_code=None)` | `POST /v1/documents/search` | [`SearchResult`](#models); `filter` is an object with `document_types`, `attributes` and `characteristics`. Take its codes from `list_document_types()` and `list_characteristics()` |

- Hybrid search: vector and keyword results fused by rank into `rrf_score`. This
  is the Basic Retrieve: results are reranked, and `rerank_score` is `None` only
  when reranking was not available for that search.
- `query` cannot be empty (`400 INVALID_REQUEST`). `limit` (1–100) is the
  maximum number of documents. `min_similarity` goes from 0 to 1.
  `workspace_code` searches one of your own workspaces.
- With `min_similarity` above 0, a document comes back only if its best chunk
  reaches that similarity. Keyword-only matches carry no similarity, so they are
  dropped.
- A chunk's similarity is `chunk.extra["similarity"]`; `extra` also carries
  `chunk_number`. Per document, `max_similarity` is its best chunk similarity,
  `None` when no chunk has one.
- `url` opens the document in the RAGfly web app, where the user needs a
  session. For a public web source it is the source's own URL.
- `location` and `fs` say where the original file lives. See
  [REST.md § File locations](REST.md#file-locations-fs).
- A search stores nothing. To keep its documents, see
  `save_search_as_collection()` under [Collections](#collections).

### Published corpora

| Method | Route | Returns |
|---|---|---|
| `list_destinations()` | `GET /v1/destinations` | `dict`: the published corpora, their regulatory areas, and whether reading them is enabled for your organization |
| `get_answering_guide(*, module=None, country=None)` | `GET /v1/answering-guide` | `dict`: how to answer from a corpus with your own model after `search` |

- `destination` in `search()` and `ask()` reads a published corpus instead of
  your own documents, for example
  `destination={"module": "regulation", "country": "CL"}`. It also takes
  `workspace_code` and `area_code` to narrow it. Usage and conversations stay in
  your organization.
- An `ask` conversation is bound to its destination: continue it only with the
  same one (`409 CONVERSATION_DESTINATION_MISMATCH` otherwise).
- `get_answering_guide()` gives the rules of the application that owns the
  corpus (for example, how to treat dates and validity in regulation), then a
  check to run on every draft against the search results, with a second search
  when something is missing. Read it once before your first answer; it comes in
  the language of your account. `module` is `"regulation"` (with `country`, for
  example `"CL"`) or `"private"` for your own documents; left out, it is the
  corpus your searches read by default.

```python
guide = client.get_answering_guide(module="regulation", country="CL")
chile = {"module": "regulation", "country": "CL"}
result = client.search("minimum notice for a shareholders meeting", destination=chile)
```

### Public URL ingestion

| Method | Route | Returns |
|---|---|---|
| `ingest_public_url(url, idempotency_key, *, workspace_code=None, confirm_public_content=False)` | `POST /v1/documents/public-url` | `dict`: `process_code`, `status` (`PENDING`, `IN_PROGRESS`, `COMPLETED` or `ERROR`), `document_code` when known, `idempotent` |
| `public_url_ingestion_status(process_code)` | `GET /v1/documents/public-url/{process_code}` | `dict`: the same fields, without fetching the URL again |

- `ingest_public_url()` downloads and ingests one HTTPS document that anyone can
  open without credentials. The indexed copy stays in your organization and
  workspace. It needs document upload permission, and `workspace_code` must be
  the active workspace.
- `idempotency_key` travels in the `Idempotency-Key` header. Repeating a key
  returns the same ingestion (`idempotent: True`). The URL is not refreshed
  automatically: send a new key to fetch it again.
- `confirm_public_content` is deprecated and ignored.

### Collections

| Method | Route | Returns |
|---|---|---|
| `list_collections(*, limit=20)` | `GET /v1/collections` | `dict`: `collections`, `total` |
| `get_collection(collection_id, *, document_limit=20)` | `GET /v1/collections/{collection_id}` | `dict`: `collection`, `documents`, `total_documents` |
| `refresh_collection(collection_id)` | `POST /v1/collections/{collection_id}/refresh` | `dict`: the collection |
| `save_collection(collection_id)` | `POST /v1/collections/{collection_id}/save` | `dict`: the collection |
| `compose_collections(operation, collection_id_a, collection_id_b, *, name="", collection_type="TEMPORARY")` | `POST /v1/collections/compose` | `dict`: the new collection |
| `read_collection(collection_id, *, resolution="manifest", query="", limit=50)` | `POST /v1/collections/{collection_id}/read` | `dict`: `resolution`, `total`, `items` |
| `save_search_as_collection(query, *, max_documents=None, name=None, collection_type=None, collection_id=None, filter=None, location_code=None)` | `POST /v1/collections/from-search` | `dict`: the new collection, or `created: False` when the search had no candidates |

`refresh_collection` re-materializes a collection and `save_collection` turns a `TEMPORARY`
collection into a `SAVED` one. In `compose_collections`, `operation` is `union`, `intersection`,
`difference` or `symmetric_difference`, and `collection_type` is `TEMPORARY` or `SAVED`.
In `read_collection`, `resolution` is `count`, `manifest`, `chunks` or `text`, and
`chunks` needs a `query`. Other values answer `400 INVALID_REQUEST`. Bounds:
`limit` 1–200 in `list_collections`, `document_limit` 1–200, `limit` 1–500 in
`read_collection`.

`save_search_as_collection()` runs the search again and keeps its candidate
documents as a new collection of the active workspace; call it only when the
person wants to keep that set. Only documents you can see are saved. The
collection is a snapshot with no criterion, so `refresh_collection()` does not
apply to it. `max_documents` goes from 1 to 200 (server default 100), `name`
defaults to the query, and `collection_type` is `SAVED` (default) or
`TEMPORARY`. `collection_id`, `filter` and `location_code` narrow the search as
in `search_filtered()`.

### Queue and runs

| Method | Route | Returns |
|---|---|---|
| `queue(*, process=None, status=None, limit=20)` | `GET /v1/queue` | `dict`: `items`, `total` |
| `list_runs(*, limit=10)` | `GET /v1/runs` | `dict`: `runs` |

`process` is a process type code. `status` is `PENDING`, `IN_PROGRESS`,
`COMPLETED`, `ERROR` or `WAITING`. Bounds: `limit` 1–200 in `queue` and 1–100 in
`list_runs`.

### Catalog and skills

| Method | Route | Returns |
|---|---|---|
| `catalog(*, type="ALL")` | `GET /v1/catalog` | `dict`: `functions`, `skills`, `total_functions`, `total_skills` |
| `list_document_types(*, workspace_code=None)` | `GET /v1/catalog/document-types` | `dict`: `document_types` (each with `code`, `name`, `parent_code`), the codes `filter.document_types` takes |
| `list_characteristics(*, document_types=None, workspace_code=None)` | `GET /v1/catalog/characteristics` | `dict`: `characteristics` (each with `category_code`, `code`), for those types and their more specific ones |
| `get_function(function_code)` | `GET /v1/functions/{function_code}` | `dict`: `code`, `name`, `alias`, `description`, `summary`, `url`, `documentation`, `behaviors`, `operations` |
| `list_skills()` | `GET /v1/skills` | `dict`: `skills` |
| `get_skill(skill_code)` | `GET /v1/skills/{skill_code}` | `dict`: the skill |
| `run_skill(skill_code, *, collection_id=None, document_code=None)` | `POST /v1/skills/{skill_code}/run` | `dict`: the queued run |

`type` is `ALL`, `FUNCTIONS` or `SKILLS`; any other value is read as `ALL`.
`list_skills()` returns the same list as `catalog()["skills"]`. `get_skill()`
includes the prompt and the model only when the key's role administers skills.
`run_skill()` needs `collection_id` or `document_code` (`400 INVALID_REQUEST` when
neither is given).

### Ask and agent

| Method | Route | Returns |
|---|---|---|
| `ask(question, *, conversation_id=None, function_code="CHAT-USER", location_code=None, mode=None, destination=None)` | `POST /v1/ask` | [`AskResponse`](#models); `location_code` narrows only this request; `destination` answers from a published corpus. `mode="help"` answers questions about RAGfly itself (how to use or integrate it) with no links to web screens; it does not search your documents |
| `agent_context(*, function_profile="user_chat")` | `GET /v1/agent/context` | [`AgentContext`](#models) |
| `run_agent_tool(public_name, arguments, *, function_profile="user_chat")` | `POST /v1/agent/tools/{public_name}` | The tool's JSON result |

- `ask()` retrieves and generates the answer. There is no streaming. Its
  `status` is `COMPLETED`, or `IN_PROGRESS` when the answer takes longer than
  about 25 seconds: then `answer` is empty and `get_answer()` returns it later.
  To continue a conversation, pass the `conversation_id` you got back. `function_code` is the interface function, which sets the
  conversation's LLM model; it is used when the call opens a new conversation.
- `function_profile` is `user_chat` or `support_chat`.
- `run_agent_tool()` runs one of the tools that `agent_context()` lists.
  `arguments` must be a `dict`. Tool names are stable English public
  identifiers; catalog-backed names derive from the catalog's `*_en` aliases.
  The available tools and their argument schemas vary by identity and profile,
  so read them from `agent_context()` at run time and pass `public_name`
  unchanged ([REST.md § Agent context](REST.md#agent-context-and-agent-tools)).

### Organization

| Method | Route | Returns |
|---|---|---|
| `get_organization(*, workspace_code=None)` | `GET /v1/organization` | `dict`: `group`, `workspace`, `missing` |
| `update_organization(*, group_description=None, group_system_prompt=None, workspace_description=None, workspace_system_prompt=None, workspace_code=None)` | `PUT /v1/organization` | `dict`: `group`, `workspace`, `missing`, `applied` |
| `draft_organization(*, source_text="", workspace_code=None)` | `POST /v1/organization/draft` | `dict`: `generated`, `group`, `workspace`, `notice` |

`update_organization()` writes only the fields you pass. `draft_organization()`
proposes the texts from your `source_text` and saves nothing. Why these texts
matter: [REST.md § Set up your organization first](REST.md#set-up-your-organization-first).

### Usage, conversations and processes

| Method | Route | Returns |
|---|---|---|
| `get_usage()` | `GET /v1/usage` | `dict`: the plan (`plan_code`, `period_start`, `period_end`, …) and `quotas` |
| `list_conversations(*, function_code=None, limit=50)` | `GET /v1/conversations` | `dict`: `conversations`, `total` |
| `get_answer(conversation_id)` | `GET /v1/conversations/{conversation_id}/answer` | `dict`: the answer to the last question; `status` is `COMPLETED` (with `answer`), `IN_PROGRESS`, `FAILED` or `NO_QUESTION`. Reading it uses no quota |
| `delete_conversation(conversation_id)` | `DELETE /v1/conversations/{conversation_id}` | `dict`: `deleted`, `conversation_id` |
| `list_processes(*, status=None, process_type=None, category=None, mine=None, only_open=None, limit=20, page=1)` | `GET /v1/processes` | `dict`: `processes`, `total`, `page`, `limit` |
| `get_process(process_code)` | `GET /v1/processes/{process_code}` | `dict`: the process |
| `update_process(process_code, *, status=None, priority=None, name=None, description=None, comments=None, assigned_to=None, due_at=None, finished_at=None, cost=None)` | `PATCH /v1/processes/{process_code}` | `dict`: the updated process |

`mine=True` keeps the processes created by or assigned to the caller.
`update_process()` writes only the fields you pass; with none, the API answers
`400 INVALID_REQUEST`. Bounds: `limit` 1–200 in both lists, `page` 1 or more.

### Operations executor

| Method | Route | Returns |
|---|---|---|
| `list_operations()` | `GET /v1/operations` | `dict`: `operations` (each with `code`, `kind`, `confirm_required`, `functions`), `total` |
| `get_operation(code)` | `GET /v1/operations/{code}` | `dict`: the same fields plus `input_schema` and `output_schema` |
| `run_operation(code, input=None, *, confirm=False)` | `POST /v1/operations/{code}:execute` | `dict`: `code`, `kind`, `executed`, `result` |

These three run the operations behind the screens of the RAGfly app, with the
same permissions and audit as the web app. Use them for anything that has no
named route above. `kind` is `read`,
`write` or `write_confirm`. A `write_confirm` operation runs only with
`confirm=True`. Without it nothing runs, and the answer carries
`"executed": False`, `"confirm_required": True` and a `"preview"` of the input.

```python
ops = client.list_operations()["operations"]            # what this key can run
detail = client.get_operation("document_types.update")  # input_schema / output_schema

client.run_operation("document_types.update", {"code": "TDOC_...", "name": "Invoices"})

preview = client.run_operation("document_types.delete", {"code": "TDOC_..."})
assert preview["executed"] is False                     # nothing ran
client.run_operation("document_types.delete", {"code": "TDOC_..."}, confirm=True)
```

Input fields, validation details and catalog values inside `input` and `result`:
[REST.md § Discover what a key can do](REST.md#discover-what-a-key-can-do--v1operations).

### Lifecycle

| Method | Effect |
|---|---|
| `close()` | Closes the HTTP client |
| `with RAGfly(...) as client:` | Returns the client, and calls `close()` on exit |

## Models

All models are dataclasses exported by `ragfly`:

```python
@dataclass
class Chunk:
    text: str
    page: Optional[int] = None
    extra: dict = field(default_factory=dict)
    open_url: Optional[str] = None

@dataclass
class Document:
    code: Optional[str]
    name: Optional[str]
    summary: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None
    rrf_score: Optional[float] = None
    max_similarity: Optional[float] = None
    rerank_score: Optional[float] = None
    fs: Optional[dict] = None
    chunks: list[Chunk] = field(default_factory=list)
    extra: dict = field(default_factory=dict)

@dataclass
class SearchResult:
    query: str
    total_documents: int
    total_chunks: int
    duration_ms: Optional[float]
    documents: list[Document]
    answering_guide_reminder: Optional[str] = None
    extra: dict = field(default_factory=dict)

@dataclass
class AskResponse:
    answer: str
    conversation_id: Optional[int]
    extra: dict = field(default_factory=dict)
    status: str = "COMPLETED"

@dataclass
class AgentLayer:
    code: str
    name: str
    sha256: str

@dataclass
class AgentContext:
    function_profile: str
    system_prompt: str
    system_prompt_hash: str
    layers: list[AgentLayer] = field(default_factory=list)
    identity: dict = field(default_factory=dict)
    tools: list[dict] = field(default_factory=list)
    limits: dict = field(default_factory=dict)
```

| Field | What it carries |
|---|---|
| `Chunk.page` | Page number, `None` when the source has no pages |
| `Chunk.extra` | `similarity` (this chunk's score) and `chunk_number` |
| `Chunk.open_url` | Opens the original at this chunk (web viewer, or the public original with `#page=N`): use it as the citation link |
| `Document.rrf_score` | The document's hybrid rank |
| `Document.max_similarity` | Best chunk similarity, `None` when no chunk has one |
| `Document.rerank_score` | The reranker's score; `None` only when reranking was not available for that search |
| `Document.url` | Opens the document in the RAGfly web app (session needed); for a public web source, the source URL |
| `Document.fs` | How to open the original file, in `fs["how_to_open"]` |
| `Document.extra` | The other fields of the document as the API sends them, such as `validity` and `original_rerank_score` (see below) |
| `SearchResult.query` | The query you passed, set by the client |
| `SearchResult.answering_guide_reminder` | On a published corpus: read `get_answering_guide()` once and check each draft against these results. `None` on your own documents |
| `SearchResult.extra` | The other fields of the search response: `destination`, `coverage`, `validity_period` and `candidate_overview` (see below) |
| `AskResponse.extra` | The other fields of the `/v1/ask` response: `message_id` and `user_message_id` |
| `AskResponse.status` | `COMPLETED` (`answer` is filled) or `IN_PROGRESS` (`answer` is empty; read it with `get_answer()`) |
| `AgentContext.identity` | `user_alias`, `group`, `workspace`, `area`, `active_area`, `effective_area`, `authorized_area_root`, `area_focus_is_explicit`, `profile`; role identifiers are not exposed |
| `AgentContext.tools` | Tool contracts as the API sends them: `operation`, `public_name`, `input_schema`, `read_only` |
| `AgentContext.limits` | `max_iterations`, `max_retrieval_calls`, `timeout_seconds` |

When the corpus tracks validity, `document.extra["validity"]` says whether the
document applies in the period the query asks about (no date means today;
`result.extra["validity_period"]` says which). `NOT_VALID` means it did not apply
then, with `not_valid_reason` (for example `NO_LONGER_IN_FORCE`): do not present
it as the rule of that period. With `destination`, `result.extra["coverage"]`
lists the areas of the corpus you read and their document counts; if the
question is about one that is missing, say the corpus does not cover it.
`result.extra["candidate_overview"]` summarizes every candidate considered, by
document type, modified year, language and location, so you can refine with
`filter` or `location_code`.

Other `validity` values: `PENDING_PUBLICATION` is a preliminary text (approved,
not yet published), never the applicable rule; `pending_amendments` on a valid
document lists such texts that would change it. `SUPERSEDED` is a preliminary
that was already published (`published_as`) or dropped. `not_valid_reason`
`NOT_YET_IN_FORCE` means published but starting later: name it as the upcoming
change with its date. `version_after_period` means the stored wording is newer
than the period asked about. `superseded_on` marks an earlier version of a
modified document, replaced by `superseded_by`. A document with no start date on
record applies from always, and one with no end date applies until today.

The SDK drops the `schema_version` field of `/v1/agent/context`.

## Errors

Any response with HTTP status 400 or higher raises `RAGflyError`:

```python
from ragfly import RAGfly, RAGflyError

try:
    client.get_document("DOES-NOT-EXIST")
except RAGflyError as err:
    print(err.status_code, err.code, str(err), err.details)
    # 404 NOT_FOUND The requested resource was not found. {}
```

| Attribute | Where it comes from |
|---|---|
| `str(err)` | The envelope's `message`. The documented `/v1` contract always supplies the fixed English envelope; if a custom endpoint or intermediary violates it, the SDK may fall back to its response text |
| `status_code` | The HTTP status |
| `code` | The envelope's public `code`, `None` when the body has none |
| `details` | The envelope's `details`, `{}` when absent |

`/v1` answers every error with the public envelope
`{"code", "message", "details", "request_id"}`. The SDK reads `code`, `message`
and `details`; it does not keep `request_id`. The server fills `request_id` by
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
- Not wrapped in `RAGflyError`: network failures and timeouts raise `httpx`
  exceptions (`httpx.TimeoutException`, `httpx.ConnectError`, …), and
  `run_agent_tool()` raises `TypeError` when `arguments` is not a `dict`.

## Authentication

```python
import os
from ragfly import RAGfly

client = RAGfly(api_key=os.environ["RAGFLY_API_KEY"])
print(client.session())  # identity and active workspace
```

- The key travels as `Authorization: Bearer <api_key>` on every request.
- An API key only works on `/v1` routes: any other route answers `403` to it.
  Every method of this SDK calls a `/v1` route.
- A signed-in person creates and revokes API keys in the RAGfly web app (API
  Keys). An API key cannot create or revoke keys.
- The key acts with its owner's permissions: a route its role does not reach
  answers `403 FORBIDDEN`. More in [REST.md § Authentication](REST.md#authentication).

## See also

- [REST.md](REST.md): the HTTP contract behind every method.
- [SDK-TS.md](SDK-TS.md): the TypeScript SDK, with the same surface.
- [MCP.md](MCP.md): the same capabilities as MCP tools, and the `fs` rules.
