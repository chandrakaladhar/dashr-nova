"use client";

import { useActionState, useId } from "react";
import { createProjectAction, type CreateProjectState } from "../actions";

interface Props {
  userId: string;
  services: { name: string; label: string }[];
}

export function ProjectForm({ userId, services }: Props) {
  const [state, action, pending] = useActionState<CreateProjectState, FormData>(createProjectAction, {});
  const id = useId();

  // Accessibility: each field's error and hint are separate elements linked
  // with aria-describedby, and an invalid field gets aria-invalid, so screen
  // readers announce "invalid" and the message when the field is focused.
  const errorsFor = (name: string) => state.fieldErrors?.[name] ?? [];
  const describe = (name: string, hint?: boolean) => {
    const ids = [hint ? `${id}-${name}-hint` : "", errorsFor(name).length ? `${id}-${name}-error` : ""].filter(Boolean);
    return {
      "aria-invalid": errorsFor(name).length ? (true as const) : undefined,
      "aria-describedby": ids.length ? ids.join(" ") : undefined,
    };
  };
  const fieldError = (name: string) =>
    errorsFor(name).length ? (
      <span id={`${id}-${name}-error`} className="field-error">
        {errorsFor(name).join(" ")}
      </span>
    ) : null;

  return (
    <form action={action} className="form">
      {state.error && (
        <div className="alert" role="alert">
          <strong>{state.error}</strong>
          {state.violations && (
            <ul>
              {state.violations.map((v) => (
                <li key={v.code}>
                  {v.message} <code>{v.code}</code>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="muted">
        Fields marked <span className="required" aria-hidden="true">*</span>
        <span className="visually-hidden">with an asterisk</span> are required.
      </p>

      <div className="field">
        <label htmlFor={`${id}-name`}>
          Name <span className="required" aria-hidden="true">*</span>
        </label>
        <input id={`${id}-name`} name="name" required minLength={3} maxLength={120} {...describe("name")} />
        {fieldError("name")}
      </div>

      <div className="field">
        <label htmlFor={`${id}-description`}>Description</label>
        <textarea id={`${id}-description`} name="description" rows={2} {...describe("description")} />
        {fieldError("description")}
      </div>

      <div className="field">
        <label htmlFor={`${id}-dataClassification`}>Data classification</label>
        <select
          id={`${id}-dataClassification`}
          name="dataClassification"
          defaultValue="internal"
          {...describe("dataClassification")}
        >
          <option value="public">Public</option>
          <option value="internal">Internal</option>
          <option value="sensitive">Sensitive</option>
        </select>
        {fieldError("dataClassification")}
      </div>

      <div className="field">
        <label htmlFor={`${id}-ethicsApprovalId`}>Ethics approval ID</label>
        <span id={`${id}-ethicsApprovalId-hint`} className="muted">
          Required for sensitive data.
        </span>
        <input id={`${id}-ethicsApprovalId`} name="ethicsApprovalId" {...describe("ethicsApprovalId", true)} />
        {fieldError("ethicsApprovalId")}
      </div>

      <fieldset aria-describedby={errorsFor("services").length ? `${id}-services-error` : undefined}>
        <legend>Services</legend>
        <div className="checks">
          {services.map((s) => (
            <label key={s.name} className="check">
              <input type="checkbox" name="services" value={s.name} defaultChecked /> {s.label}
            </label>
          ))}
        </div>
        {fieldError("services")}
      </fieldset>

      <div className="field">
        <label htmlFor={`${id}-members`}>Other members</label>
        <span id={`${id}-members-hint`} className="muted">
          One user ID per line; add &quot;lead&quot; after the ID for a co-lead. You ({userId}) lead.
        </span>
        <textarea id={`${id}-members`} name="members" rows={3} placeholder={"bob\ncarol lead"} {...describe("members", true)} />
        {fieldError("members")}
      </div>

      <button type="submit" disabled={pending} aria-busy={pending || undefined}>
        {pending ? "Creating…" : "Create project"}
      </button>
    </form>
  );
}
