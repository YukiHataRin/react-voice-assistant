import InfoIcon from './icons/InfoIcon.tsx';

const Header = () => {
  return (
    <header className="flex items-center justify-start p-4 border-b border-gray-800">
      <div className="flex items-center gap-3 text-white">
        <InfoIcon />
        <h2 className="text-xl font-bold">語音助理</h2>
      </div>
    </header>
  );
};
export default Header;
