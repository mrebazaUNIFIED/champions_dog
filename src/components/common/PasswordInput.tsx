'use client';

import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import { Icon } from './Icon';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  wrapperClassName?: string;
}

/** Input de contraseña con botón de ojito para mostrar/ocultar el texto. */
export function PasswordInput({ wrapperClassName = '', className = '', ...rest }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`relative ${wrapperClassName}`}>
      <input
        {...rest}
        type={visible ? 'text' : 'password'}
        className={`w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 pr-10 text-on-surface outline-none focus:border-primary ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
      >
        <Icon name={visible ? 'visibility_off' : 'visibility'} className="text-lg" />
      </button>
    </div>
  );
}
