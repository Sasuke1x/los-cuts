'use client';
import { createContext, useContext, useRef, useState } from 'react';
import {
  blankFields,
  safeUrl,
  type Fields,
  type Field,
  type ImageValue,
} from '../../content/cms';
import type { SiteMedia } from '../../content/site-media';

export const Library = createContext<{
  assets: ImageValue[];
  media: SiteMedia;
  uploadFile: (
    data: FormData,
    choose?: (image: ImageValue) => void,
  ) => Promise<void>;
} | null>(null);

export function PhotoField({
  name,
  value,
  label,
  change,
  fallback,
}: {
  name: string;
  value: ImageValue;
  label: string;
  change: (image: ImageValue) => void;
  fallback?: ImageValue;
}) {
  const { assets, uploadFile } = useContext(Library)!;
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState('');
  const [browse, setBrowse] = useState(false);
  const shown = value.src ? value : fallback;
  const options =
    value.src && !assets.some((a) => a.src === value.src)
      ? [value, ...assets]
      : assets;
  return (
    <fieldset className="cms-photo-field">
      <legend>{label}</legend>
      {shown?.src && <img src={shown.src} alt={shown.alt} loading="lazy" />}
      {fallback?.src && !value.src && (
        <p>Using the gallery manager’s default photo.</p>
      )}
      <div className="cms-row-actions">
        <button
          type="button"
          onClick={() => {
            setBrowse(true);
            setSearch('');
            dialog.current?.showModal();
          }}
        >
          Browse photos
        </button>
        <label className="cms-upload">
          Upload here
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label={'Upload ' + label}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const data = new FormData();
              data.set('photo', file);
              e.target.value = '';
              void uploadFile(data, (asset) => change({ ...asset, alt: '' }));
            }}
          />
        </label>
      </div>
      <dialog
        ref={dialog}
        aria-label="Photo library"
        onClose={() => setBrowse(false)}
      >
        {browse && (
          <>
            <div className="cms-row-actions">
              <h2>Photo library</h2>
              <button type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <label>
              Find a photo
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <div className="cms-thumbs">
              {options
                .filter((a) =>
                  a.alt.toLowerCase().includes(search.trim().toLowerCase()),
                )
                .map((a) => (
                  <button
                    type="button"
                    key={a.src}
                    aria-pressed={a.src === value.src}
                    onClick={() => {
                      change(a);
                      dialog.current?.close();
                    }}
                  >
                    <img src={a.src} alt="" loading="lazy" />
                    {a.alt || 'Uploaded photo'}
                  </button>
                ))}
              <p>No matching photos.</p>
            </div>
          </>
        )}
      </dialog>
      <label>
        Choose photo
        <select
          name={name + '.src'}
          value={value.src}
          onChange={(e) =>
            change(
              options.find((a) => a.src === e.target.value) ?? {
                src: '',
                alt: '',
              },
            )
          }
        >
          <option value="">
            {fallback ? 'Use gallery default' : 'No photo'}
          </option>
          {options.map((a) => (
            <option key={a.src} value={a.src}>
              {a.alt || 'Uploaded photo'}
            </option>
          ))}
        </select>
      </label>
      <label>
        Photo description (alt text)
        <input
          name={name + '.alt'}
          value={value.alt}
          maxLength={250}
          placeholder="Describe the photo"
          onChange={(e) => change({ ...value, alt: e.target.value })}
        />
      </label>
    </fieldset>
  );
}

export function Order({
  index,
  length,
  move,
  remove,
  section = false,
}: {
  index: number;
  length: number;
  move: (to: number) => void;
  remove?: () => void;
  section?: boolean;
}) {
  const title = section ? 'Move section' : 'Move';
  return (
    <div className="cms-row-actions">
      <button type="button" disabled={!index} onClick={() => move(index - 1)}>
        {title} up
      </button>
      <button
        type="button"
        disabled={index === length - 1}
        onClick={() => move(index + 1)}
      >
        {title} down
      </button>
      {remove && (
        <button
          type="button"
          className="cms-delete"
          onClick={() => {
            if (
              confirm(
                'Remove this ' +
                  (section ? 'section' : 'item') +
                  ' from the draft?',
              )
            )
              remove();
          }}
        >
          Remove {section ? 'section' : 'item'}
        </button>
      )}
    </div>
  );
}
export function moved<T>(arr: T[], from: number, to: number) {
  const copy = arr.slice();
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}

function Rows({
  name,
  field,
  rows,
  change,
  mode,
}: {
  name: string;
  field: Field;
  rows: Fields[];
  change: (v: Fields[]) => void;
  mode: string;
}) {
  const list = useRef<HTMLFieldSetElement>(null);
  function reveal(index: number) {
    requestAnimationFrame(() => {
      const details =
        list.current?.querySelectorAll<HTMLDetailsElement>(':scope > details');
      details?.forEach((el, i) => {
        el.open = i === index;
      });
      details?.[index]?.scrollIntoView({ block: 'start' });
    });
  }
  return (
    <fieldset ref={list} className="cms-list">
      <legend>{field.label}</legend>
      {rows.map((row, i) => (
        <details key={i}>
          <summary>
            {String(
              row.credit ||
                row.title ||
                row.name ||
                row.caption ||
                row.body ||
                'Item ' + (i + 1),
            ).slice(0, 80)}
          </summary>
          <FieldsEditor
            spec={field.fields!}
            values={row}
            prefix={name + '.' + i}
            mode={mode}
            change={(v) => change(rows.map((r, j) => (j === i ? v : r)))}
          />
          <Order
            index={i}
            length={rows.length}
            move={(to) => {
              change(moved(rows, i, to));
              reveal(to);
            }}
            remove={() => change(rows.filter((_, j) => j !== i))}
          />
        </details>
      ))}
      <button
        type="button"
        disabled={rows.length >= 60}
        onClick={() => {
          change([...rows, blankFields(field.fields!)]);
          reveal(rows.length);
        }}
      >
        Add item
      </button>
    </fieldset>
  );
}

export function FieldsEditor({
  spec,
  values,
  prefix,
  change,
  mode,
}: {
  spec: Record<string, Field>;
  values: Fields;
  prefix: string;
  change: (values: Fields) => void;
  mode: string;
}) {
  const { media } = useContext(Library)!;
  return (
    <>
      {Object.entries(spec).map(([key, f]) => {
        const name = prefix + '.' + key;
        const v = values[key];
        const put = (value: unknown) => change({ ...values, [key]: value });
        if (mode === 'navigation' && key === 'detail') return null;
        if (mode === 'home-gallery' && /^(clips|category)/.test(key))
          return null;
        if (f.type === 'image')
          return (
            <PhotoField
              key={name}
              name={name}
              label={f.label}
              value={v as ImageValue}
              change={put}
              fallback={
                mode === 'event-hero'
                  ? media.events
                  : mode === 'film'
                    ? media.cover
                    : undefined
              }
            />
          );
        if (f.type === 'list')
          return (
            <Rows
              key={name}
              name={name}
              field={f}
              rows={v as Fields[]}
              change={put}
              mode={mode}
            />
          );
        const link = f.type === 'url' || f.type === 'video';
        const invalid = link && !safeUrl(String(v), f.type === 'video');
        return (
          <label key={name}>
            {f.label}
            {f.type === 'long' ? (
              <textarea
                name={name}
                rows={4}
                maxLength={6000}
                value={String(v)}
                onChange={(e) => put(e.target.value)}
              />
            ) : (
              <input
                name={name}
                value={String(v)}
                onChange={(e) => put(e.target.value)}
                maxLength={link ? 2000 : 500}
                aria-invalid={invalid}
                autoCapitalize={link ? 'none' : undefined}
                spellCheck={link ? false : undefined}
              />
            )}
            {invalid && (
              <small>
                Use a full https:// link or a site path like /services. Phone
                and email links start with tel:, sms: or mailto:.
              </small>
            )}
          </label>
        );
      })}
    </>
  );
}
