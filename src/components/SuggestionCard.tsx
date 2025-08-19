interface SuggestionCardProps {
  text: string;
}

const SuggestionCard = ({ text }: SuggestionCardProps )=> {
  return (
    <div className="bg-surface rounded-lg p-4 transition-all duration-300 ease-in-out hover:bg-gray-800 cursor-pointer">
      <p className="text-text-primary text-lg">{text}</p>
    </div>
  );
};
export default SuggestionCard;
