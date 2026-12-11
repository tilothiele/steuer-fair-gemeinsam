interface LoadingSpinnerProps {
	className?: string;
	size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner = ({
	className = '',
	size = 'md',
}: LoadingSpinnerProps) => {
	const sizeClasses = {
		sm: 'w-4 h-4',
		md: 'w-6 h-6',
		lg: 'w-8 h-8',
	};

	return (
		<span
			className={`spinner ${sizeClasses[size]} ${className}`}
			role="status"
			aria-label="Wird verarbeitet"
		/>
	);
};
