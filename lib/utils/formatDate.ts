import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

export function formatDate(dateString: string): string {
  return format(parseISO(dateString), 'd MMMM yyyy', { locale: id });
}

export function formatDateTime(dateString: string): string {
  return format(parseISO(dateString), 'd MMMM yyyy, HH:mm', { locale: id });
}

export function formatRelative(dateString: string): string {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true, locale: id });
}

export function formatDateShort(dateString: string): string {
  return format(parseISO(dateString), 'dd/MM/yyyy', { locale: id });
}

export function formatTime(timeString: string): string {
  return timeString ? timeString.slice(0, 5) + ' WIB' : '-';
}
