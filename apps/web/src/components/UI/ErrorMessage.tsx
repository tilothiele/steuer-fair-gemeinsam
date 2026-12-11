import { AlertTriangle } from 'lucide-react';

interface ErrorMessageProps {
	message: string;
	className?: string;
}

export const ErrorMessage = ({
	message,
	className = '',
}: ErrorMessageProps) => {
	return (
		<div className={`error-message ${className}`} role="alert">
			<AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
			<span>{message}</span>
		</div>
	);
};
