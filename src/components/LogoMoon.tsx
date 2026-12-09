import { asset } from '../data';

export default function LogoMoon({ onClick }: { onClick?: () => void }) {
    return (
        <a href="#top" className="logo" aria-label="moon — back to top" onClick={onClick}>
            <span>m</span>
            <img src={asset('moonPicV3.webp')} alt="" className="logo__moon" />
            <span>on</span>
        </a>
    );
}
