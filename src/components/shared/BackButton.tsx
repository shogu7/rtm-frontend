import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
    label?: string; 
    className?: string; 
}

export const BackButton = ({ label = 'Retour', className = '' }: BackButtonProps) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(-1); // go back to previous page
    };

    return (
        <button onClick={handleClick} className={className}>
            {label}
        </button>
    );
};
