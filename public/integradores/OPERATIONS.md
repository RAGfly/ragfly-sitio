# Operations reference

> Generated from `backend/baselines/agent_surface/parity_manifest.json` by
> `backend/scripts/generar_referencia_operaciones.py`. Do not edit by hand.

Besides its named routes, `/v1` runs **every operation of the RAGfly application** through
one generic executor, with the same permissions as the web app. What a key can run depends
on its role: `GET /v1/operations` lists only what that key can run, and this page lists
everything that exists.

## Call any operation, on any surface

| Surface | List | Detail (input and output schema) | Run |
|---|---|---|---|
| REST | `GET /v1/operations` | `GET /v1/operations/{code}` | `POST /v1/operations/{code}:execute` with `{"input": {…}, "confirm": false}` |
| MCP | `list_operations` | `get_operation(code)` | `run_operation(code, input, confirm)` |
| CLI | `ragfly cloud operation list` | `ragfly cloud operation show CODE` | `ragfly cloud operation run CODE --input-json '{…}' [--confirm]` |
| Python SDK | `client.list_operations()` | `client.get_operation(code)` | `client.run_operation(code, input, confirm=False)` |
| TypeScript SDK | `client.listOperations()` | `client.getOperation({ code })` | `client.runOperation({ code, input, confirm })` |

Kinds:

- `read` does not change anything;
- `write` changes data;
- `write_confirm` (deletes, reverts, resets) does nothing unless `confirm` is true. Without
  it, the answer is `{"executed": false, "preview": …}`.

Field names, catalog codes, enum values, published schema defaults, validation details,
and API-authored messages are English. Catalog codes use the public English alias stored
on the same row; read `document_statuses.list` for current status values.
Internal role identifiers and fields without a public mapping are omitted. A catalog value
without an English alias fails with a safe English error instead of exposing its internal code.
Organization-authored names, descriptions, prompts and document content keep their original language.

## Operations (89: 36 read, 41 write, 12 write_confirm)

*Minimum profile* is the lowest access level of the screens that use the operation;
the key's role must also include one of those screens.

### `applications`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `applications.list` | read | ADMINISTRATOR | `MANAGE_USERS` |

### `areas`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `areas.create` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `areas.list` | read | USER | `COLLECTIONS`, `MANAGE_USERS`, `MANAGE_WORKSPACES` |
| `areas.list_locations` | read | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `areas.update` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |

### `audit`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `audit.list` | read | ADMINISTRATOR | `AUDIT_USERS`, `SECURITY-DASHBOARD` |

### `collections`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `collections.create` | write | USER | `COLLECTIONS` |
| `collections.delete` | write_confirm | USER | `COLLECTIONS` |
| `collections.list` | read | USER | `CHAT-USER`, `COLLECTIONS` |
| `collections.list_documents` | read | USER | `COLLECTIONS` |
| `collections.reapply_skill` | write | USER | `COLLECTIONS` |
| `collections.refresh` | write | USER | `COLLECTIONS` |
| `collections.save` | write | USER | `COLLECTIONS` |
| `collections.set_criteria` | write | USER | `COLLECTIONS` |
| `collections.update` | write | USER | `COLLECTIONS` |

### `conversations`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `conversations.get` | read | USER | `CHAT-FINAL-USER` |

### `document_statuses`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `document_statuses.list` | read | ADMINISTRATOR | `DOCS_DASHBOARD` |

### `document_types`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `document_types.add_category` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.add_feature` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.create` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES`, `GROUP_DOCUMENT_TYPES` |
| `document_types.delete` | write_confirm | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES`, `GROUP_DOCUMENT_TYPES` |
| `document_types.get_boundary` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.get_impact` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.list` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.list_categories` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.list_features` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.remove_category` | write_confirm | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.remove_feature` | write_confirm | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.set_boundary` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.summary_by_workspace` | read | ADMINISTRATOR | `GROUP_DOCUMENT_TYPES` |
| `document_types.update` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES`, `GROUP_DOCUMENT_TYPES` |
| `document_types.update_category` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `document_types.update_feature` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES`, `GROUP_DOCUMENT_TYPES` |

### `documents`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `documents.count_by_status` | read | ADMINISTRATOR | `DOCS_DASHBOARD`, `PROCESS_DOCUMENTS`, `PROCESS_PIPELINE` |
| `documents.delete` | write_confirm | USER | `DOCUMENTS`, `PROCESS_DOCUMENTS` |
| `documents.get` | read | USER | `CHAT-FINAL-USER`, `DOCUMENTS`, `PRIORITY_INTAKE` |
| `documents.get_chunks` | read | USER | `DOCUMENTS` |
| `documents.get_features` | read | USER | `DOCUMENTS` |
| `documents.list` | read | USER | `DOCS_DASHBOARD`, `DOCUMENTS`, `PROCESS_DOCUMENTS` |
| `documents.report_missing` | write_confirm | ADMINISTRATOR | `PROCESS_DOCUMENTS` |
| `documents.revert` | write_confirm | USER | `DOCUMENTS`, `PROCESS_DOCUMENTS` |
| `documents.set_ingestion_order` | write | ADMINISTRATOR | `PROCESS_DOCUMENTS` |

### `feature_categories`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `feature_categories.create` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.create_type` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.delete` | write_confirm | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.generate_md` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.list` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.list_types` | read | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.reorder` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.update` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |
| `feature_categories.update_type` | write | ADMINISTRATOR | `DOC_FEATURE_CATEGORIES` |

### `functions`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `functions.get` | read | USER | `AUDIT_USERS`, `CHAT-USER`, `DOCS_DASHBOARD`, `MANAGE_GROUP_PROCESSES`, `SECURITY-DASHBOARD`, `SUBSCRIPTION_CANCELLATIONS` |

### `groups`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `groups.generate_description` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `groups.update` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `groups.update_parameters` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |

### `ingestion_runs`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `ingestion_runs.advance` | write | ADMINISTRATOR | `PROCESS_PIPELINE` |
| `ingestion_runs.cancel` | write_confirm | ADMINISTRATOR | `PROCESS_PIPELINE` |
| `ingestion_runs.start` | write | ADMINISTRATOR | `PROCESS_PIPELINE` |

### `parameter_categories`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `parameter_categories.list` | read | ADMINISTRATOR | `MANAGE_GROUP_PARAMS` |

### `parameter_types`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `parameter_types.list` | read | ADMINISTRATOR | `MANAGE_GROUP_PARAMS` |

### `parameters`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `parameters.list_group` | read | ADMINISTRATOR | `MANAGE_GROUP_PARAMS` |
| `parameters.update_group` | write | ADMINISTRATOR | `MANAGE_GROUP_PARAMS` |

### `pipeline_runs`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `pipeline_runs.list` | read | ADMINISTRATOR | `PROCESS_DOCUMENTS`, `PROCESS_PIPELINE` |
| `pipeline_runs.update` | write | ADMINISTRATOR | `PROCESS_DOCUMENTS` |

### `queue`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `queue.batch_status` | read | ADMINISTRATOR | `PROCESS_DOCUMENTS` |
| `queue.list_orphans` | read | ADMINISTRATOR | `PROCESS_PIPELINE` |
| `queue.list_run` | read | ADMINISTRATOR | `PROCESS_DOCUMENTS` |
| `queue.pipeline_summary` | read | ADMINISTRATOR | `DOCS_DASHBOARD`, `PROCESS_PIPELINE` |
| `queue.process_batch` | write | ADMINISTRATOR | `PROCESS_DOCUMENTS`, `PROCESS_PIPELINE` |
| `queue.resolve_llm_alerts` | write | ADMINISTRATOR | `PROCESS_PIPELINE` |

### `roles`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `roles.list` | read | ADMINISTRATOR | `MANAGE_USERS`, `SECURITY-DASHBOARD` |

### `session`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `session.set_active_workspace` | write | USER | `SESSION` |
| `session.unset_active_workspace` | write | USER | `SESSION` |

### `users`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `users.add_role` | write | ADMINISTRATOR | `MANAGE_USERS` |
| `users.add_workspace` | write | ADMINISTRATOR | `MANAGE_USERS` |
| `users.create` | write | ADMINISTRATOR | `MANAGE_USERS` |
| `users.delete` | write_confirm | ADMINISTRATOR | `MANAGE_USERS` |
| `users.list` | read | ADMINISTRATOR | `MANAGE_USERS` |
| `users.list_roles` | read | ADMINISTRATOR | `MANAGE_USERS` |
| `users.list_workspaces` | read | ADMINISTRATOR | `MANAGE_USERS` |
| `users.remove_role` | write_confirm | ADMINISTRATOR | `MANAGE_USERS` |
| `users.remove_workspace` | write_confirm | ADMINISTRATOR | `MANAGE_USERS` |
| `users.reorder_roles` | write | ADMINISTRATOR | `MANAGE_USERS` |
| `users.update` | write | ADMINISTRATOR | `MANAGE_USERS` |

### `workspaces`

| Operation | Kind | Minimum profile | Screens |
|---|---|---|---|
| `workspaces.create` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `workspaces.generate_description` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `workspaces.get_dependencies` | read | ADMINISTRATOR | `MANAGE_WORKSPACES` |
| `workspaces.list` | read | ADMINISTRATOR | `MANAGE_USERS`, `MANAGE_WORKSPACES`, `SECURITY-DASHBOARD` |
| `workspaces.update` | write | ADMINISTRATOR | `MANAGE_WORKSPACES` |

## Not published, and why (64)

These parts of the application do not cross to agents. A person does them in the web app,
or they are already available under another name.

| Why | Screens | Operations |
|---|---|---|
| Managing the locations documents are loaded from (creating, editing, syncing, removing and assigning them to an area, or reviewing their method and impact) is done by a person in the web app. Agents can list folders with `GET /v1/locations`. | `DOC_LOCATIONS`, `MANAGE_WORKSPACES`, `PROCESS_PIPELINE` | 16 |
| Plan changes, purchases and cancellations move money or a contract: a person does them in the web app. | `LLM_COSTS_GROUP`, `PAYMENT_METHODS`, `SUBSCRIPTION_CANCELLATIONS` | 11 |
| An agent credential does not manage credentials (API keys). | `API_KEYS`, `SECURITY-DASHBOARD` | 4 |
| Connector secrets need a person's session. | — | 4 |
| Ingestion steps driven by the web app's session. How an agent drives them is still to be decided. | `PROCESS_DOCUMENTS`, `PROCESS_PIPELINE` | 4 |
| RAGfly Desktop and observer status, and recording its download, belong to the person's own computer. | `HOME` | 3 |
| Already published as `POST /v1/ask`. | `CHAT-FINAL-USER`, `CHAT-HISTORY` | 2 |
| Connecting Google Drive is an interactive browser OAuth flow that needs a person's session; it is not an agent operation. | `PROCESS_PIPELINE` | 2 |
| Priority upload needs the file in the web browser. How an agent hands it over is still to be decided. | `PRIORITY_INTAKE` | 2 |
| Welcome notices and marking them as seen belong to the person's web interface. | `CHAT-FINAL-USER` | 2 |
| Already published as `DELETE /v1/conversations/{conversation_id}`. | `CHAT-FINAL-USER` | 1 |
| Already published as `GET /v1/conversations`. | `CHAT-FINAL-USER` | 1 |
| Already published as `GET /v1/locations`. | `CHAT-USER`, `DOC_LOCATIONS`, `MANAGE_WORKSPACES`, `PRIORITY_INTAKE`, `PROCESS_DOCUMENTS`, `PROCESS_PIPELINE` | 1 |
| Already published as `GET /v1/organization`. | `MANAGE_WORKSPACES` | 1 |
| Already published as `GET /v1/skills`. | `PROCESS_PIPELINE` | 1 |
| Already published as `GET /v1/usage`. | `LLM_COSTS_GROUP` | 1 |
| Already published as `parameters.list_group`. | `MANAGE_WORKSPACES` | 1 |
| Deleting a workspace is decided by a person in the web app. | `MANAGE_WORKSPACES` | 1 |
| Internal machinery (LLM model registry), outside the DOCS application. | `DOC_FEATURE_CATEGORIES` | 1 |
| Internal machinery (prompt engine), outside the DOCS application. | `DOC_FEATURE_CATEGORIES`, `DOC_LOCATIONS` | 1 |
| Internal machinery (translation engine), outside the DOCS application. | `DOC_FEATURE_CATEGORIES` | 1 |
| Revealing a private parameter value needs a person's session. | `MANAGE_GROUP_PARAMS` | 1 |
| Revealing encrypted content needs a person's session. The document text never crosses the boundary. | `DOCUMENTS` | 1 |
| The full document text is shown only to a person in the web app. Agents get the summary and chunks. | `DOCUMENTS` | 1 |
| The payment portal needs a person's session. | `PAYMENT_METHODS` | 1 |
