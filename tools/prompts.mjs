// Măng Tre — prompt dùng chung cho API (generate-art.mjs) và điều khiển web (gemini-web.mjs)
export const STYLE = `Children's picture-book illustration, soft flat gouache with subtle paper-grain texture. Strict warm palette: cream paper #FBF3E4, warm brown ink #3E3128, terracotta #E07856, sage green #7FA07C, honey yellow #F2B950, soft sky blue #7FB5C9, soft berry pink #C96B84. Rounded friendly shapes, simple dot eyes with rosy cheeks, soft edges, no harsh shadows, light from top-left. Absolutely no text, no letters, no watermark, no signature. Landscape 4:3 composition.`;

export const NEG = `Do not change the characters from the reference sheet. No text or letters in the image, no watermark, no extra limbs, no distorted faces, no neon colors, no photorealism, no 3D render.`;

export const STORIES = {
  'cay-tre': {
    sheet: `Character reference sheet on plain cream background #FBF3E4, four characters side by side, full body, front view, same scale for comparison. (1) KHOAI: kind poor Vietnamese farm boy about 15, slim but strong, brown patched tunic, blue-black checkered rural scarf around neck, round friendly face, big dark eyes, short black hair, barefoot. (2) BUT: gentle old sage, white hair in a small bun, long white beard, warm orange-yellow robe over brown clothes, wooden clogs, smiling closed-curve eyes, bamboo staff. (3) PHU: rich greedy fat landlord, big round belly, purple-red silk robe, dark blue headwrap, squinting curved eyes, gold ring. (4) a magical bamboo stalk with one hundred clear segments, golden-green shine, one segment half-open like a tiny chest with warm golden light inside. ${STYLE}`,
    scenes: [
      { file: 'cay-tre-cover', prompt: `Night scene under a big honey-yellow moon and stars. KHOAI stands looking up in wonder at the tall magical hundred-segment golden bamboo; one bamboo segment is half open glowing with warm golden light. BUT the old sage stands behind smiling. Rolling sage-green hills. ${STYLE}` },
      { file: 'cay-tre-s1', prompt: `Blazing sunny day. KHOAI works hard carrying two water buckets on a bamboo shoulder pole across green rice fields. In the background a wooden farmhouse where PHU the fat landlord sits counting gold coins, looking greedy. A tiny grain of rice falls in the foreground. ${STYLE}` },
      { file: 'cay-tre-s2', prompt: `A dirt path through the countryside. KHOAI kindly shares his rice ball and copper coins with BUT the old sage in yellow-orange robe who raises a begging hand. Three shiny copper coins float in the air between them. Bamboo grove behind. ${STYLE}` },
      { file: 'cay-tre-s3', prompt: `Moonlit night. BUT points his bamboo staff at the tall magical hundred-segment bamboo; one segment has just opened like a little chest showing white rice and a tiny gold ingot glowing. KHOAI watches amazed, hands clasped. ${STYLE}` },
      { file: 'cay-tre-s4', prompt: `PHU the fat landlord eagerly offers a treasure chest, house keys and a land paper to KHOAI in exchange for the magical bamboo tree which leans beside them. Behind them a small thatched farmhouse and a gentle water buffalo. ${STYLE}` },
      { file: 'cay-tre-s5', prompt: `PHU sits on the ground hugging the silent bamboo tree, face flushed red with frustration, mouth open shouting. A few bamboo leaves fall. Six empty wooden chests wait around him. Soft afternoon light. ${STYLE}` },
      { file: 'cay-tre-s6', prompt: `Warm cozy ending: KHOAI serves a rice bowl to his white-haired mother in front of a small thatched cottage with rising kitchen smoke; young green bamboo shoots fill the garden; two happy children chase each other. ${STYLE}` },
    ],
  },
  'chu-vit': {
    sheet: `Character reference sheet on plain cream background #FBF3E4, characters side by side, full body, same scale. (1) UGLY DUCKLING: a scruffy oversized duckling, bigger than its siblings, uneven gray-brown feathers, dark gray bill, slightly longer neck, big gentle sad eyes, gray legs. (2) MOTHER DUCK: warm even light-brown feathers, orange-yellow bill, kind caring eyes. (3) SIX identical fluffy sunny-yellow ducklings. (4) TWO elegant white swans with orange bills and gracefully curved necks. ${STYLE}`,
    scenes: [
      { file: 'chu-vit-cover', prompt: `Spring apple garden by a clear river. In the center the UGLY DUCKLING stands tall and gentle; on the left MOTHER DUCK with yellow ducklings; on the right two white swans greeting. ${STYLE}` },
      { file: 'chu-vit-s1', prompt: `Cozy summer nest of straw under tall big green burdock leaves. MOTHER DUCK sits warming her eggs; six eggs already hatched with fluffy yellow ducklings popping out, one big pale egg still unhatched at the end of the nest. River sparkles behind. ${STYLE}` },
      { file: 'chu-vit-s2', prompt: `Busy farmyard. The UGLY DUCKLING stands shy and sad in the middle while chickens and ducks gossip around; a red hen pecks, a puffed-up turkey looms. MOTHER DUCK spreads a wing protectively over the duckling. ${STYLE}` },
      { file: 'chu-vit-s3', prompt: `Misty dawn over a reed marsh. The UGLY DUCKLING hides among reeds while two funny young wild geese chat with it; far away a big hunting dog runs past without noticing. Soft blue smoke rises in the distance. ${STYLE}` },
      { file: 'chu-vit-s4', prompt: `Rainy evening, a crooked little cottage. Inside an old poor-sighted granny with a magnifying glass, a black tomcat, and a short-legged hen; the UGLY DUCKLING huddles small in a corner looking at the rain through the window, dreaming of water. ${STYLE}` },
      { file: 'chu-vit-s5', prompt: `White frozen lake in snowfall. The UGLY DUCKLING is stuck in a small hole of unfrozen water; a kind farmer in a straw hat raises a wooden clog to break the ice, holding it protectively. Breath puffs in the cold air. ${STYLE}` },
      { file: 'chu-vit-s6', prompt: `Spring apple garden in full white blossom. A young WHITE SWAN (same gentle eyes as the duckling) gazes at its beautiful reflection in the clear stream; three older swans swim close to greet it; two happy children on the bank throw bread. Pink petals float in the air. ${STYLE}` },
    ],
  },
};
