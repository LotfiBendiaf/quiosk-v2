'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';

type Option = { id: string; label: string };
export function MultiSelect({
  name,
  id,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  id: string;
  label: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {value.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={label}
            aria-controls={`${id}-options`}
            className="h-auto min-h-9 w-full justify-start whitespace-normal"
          >
            {value.length ? (
              <span className="flex flex-wrap gap-1">
                {value.map((id) => (
                  <Badge key={id} variant="secondary">
                    {options.find((x) => x.id === id)?.label ?? id}
                  </Badge>
                ))}
              </span>
            ) : (
              `Choisir ${label.toLowerCase()}`
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
        >
          <Command>
            <CommandInput placeholder={`Rechercher ${label.toLowerCase()}…`} />
            <CommandList id={`${id}-options`}>
              <CommandEmpty>Aucun résultat.</CommandEmpty>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={`${option.label} ${option.id}`}
                  onSelect={() =>
                    onChange(
                      value.includes(option.id)
                        ? value.filter((id) => id !== option.id)
                        : [...value, option.id],
                    )
                  }
                >
                  <Checkbox
                    checked={value.includes(option.id)}
                    aria-label={option.label}
                    tabIndex={-1}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </>
  );
}
