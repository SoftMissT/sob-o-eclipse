import { ChapterFrame } from './ChapterFrame';
import { MediaSlot } from './DossierParts';

/** #mapa: âncora reservada. O mapa interativo chega em outra entrega. */
export function MapaSection() {
    return (
        <ChapterFrame
            id="mapa"
            lede="Cartografia da campanha. Os locais aparecem no mapa conforme a mesa os descobre."
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <MediaSlot
                    ratio="16 / 9"
                    caption="Mapa cinematográfico de Yuseong-gu, Daejeon"
                    src="foundry/mapa/mapa-01.webp"
                    alt="Mapa Cinematográfico de Yuseong-gu"
                />
            </div>
        </ChapterFrame>
    );
}
