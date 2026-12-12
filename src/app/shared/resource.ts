import { Resource } from '@angular/core';

/** The resource's value, or undefined while it has none (loading, failed): value() throws on failure. */
export function current<T>(resource: Resource<T>): T | undefined {
  return resource.hasValue() ? resource.value() : undefined;
}
