/* Chapter 4 — Wallets, keys & your on-chain identity */
COURSE.push({
  num:4, id:'wallets', level:'beginner', icon:'🔑',
  title:'Wallets, keys & your on-chain identity',
  lead:'A crypto wallet doesn’t actually store coins. It stores keys. Understanding that one sentence is the difference between staying safe and getting wiped out.',
  est:'11 min',
  html:

  `<p>Your coins never leave the blockchain — they’re just balances in the shared ledger. What your "wallet" really holds is the <b>key that proves those balances are yours</b>. So a wallet is less like a purse and more like a <b>keychain</b>. Lose the keychain and the money is still out there… you just can’t ever touch it again.</p>`+

  h2('Public and private keys')+
  eli5(`Think of a magic mailbox. It has a <b>public address</b> printed on the front that you can hand out to anyone — they can drop letters (money) in. And it has a <b>private key</b> that only you hold, which is the only thing that can open the box and take things out. Sharing your address is safe and expected. Sharing your private key is handing over the box itself.`)+
  `<p>Technically: you start with a random secret number (the <b>private key</b>). Elliptic-curve math (ECDSA on the secp256k1 curve) derives a <b>public key</b> from it — easy one way, impossible to reverse. Your <b>address</b> is the last 20 bytes of the Keccak-256 hash of the 64-byte uncompressed public key. The chain of trust:</p>`+
  flow([{l:'Private key (secret)',k:'accent'},'→','Public key','→',{l:'Address (share freely)',k:'green'}], 'Each arrow is easy to compute forward and practically impossible to reverse.')+
  tech(`Signing proves ownership without revealing the secret. To send a transaction, your wallet produces an ECDSA signature <code>(v, r, s)</code> over the transaction’s hash. Anyone can verify that signature corresponds to your address — but cannot work backwards to your private key. This is also why you should be careful what you sign: a signature can authorize a token transfer or approval, not just a "login" (more on that scam in Ch.16).`)+

  h2('Seed phrases: one backup to rule them all')+
  `<p>Remembering a 64-character private key is hopeless, and you usually have many accounts. So wallets show you <b>12 (or 24) ordinary words</b> — a "seed phrase" or "recovery phrase". Those words <i>are</i> a master secret (encoded via the BIP-39 standard) from which your wallet can deterministically generate an entire tree of private keys (BIP-32/44). One phrase backs up unlimited accounts. (Some wallets also offer an optional <b>passphrase</b> — a "25th word" — for an extra layer; if you use one, back it up separately, because losing it locks you out just as surely.)</p>`+
  danger(`Your seed phrase is the keys to everything, in plain text. <b>Anyone</b> who sees it owns all your funds, instantly and irreversibly. Therefore: never type it into a website, never store it in a screenshot/cloud/notes app, never tell "support" (real support never asks). Write it on paper or steel, offline. A legitimate app shows your phrase <i>once</i>, at setup, and never asks for it again.`)+

  h2('Custodial vs non-custodial, hot vs cold')+
  dtable(
    ['Type','Who holds the keys','Trade-off'],
    [
      ['Custodial (Coinbase, Binance)','The company','Easy + recoverable, but it’s their keys — they can freeze, lose, or be hacked.'],
      ['Non-custodial (MetaMask)','You, in software','Full control; you alone are responsible for the seed.'],
      ['Hardware / cold (Ledger, Trezor)','You, on an offline device','Keys never touch the internet — gold standard for real money.']
    ]
  )+
  info(`<b>"Not your keys, not your coins."</b> Funds on an exchange are an IOU in their database. To <i>do</i> DeFi you use a non-custodial wallet so you can sign transactions yourself. For larger amounts, a hardware wallet keeps the private key on a chip that signs transactions without ever exposing the secret to your (possibly malware-infected) computer.`)+

  h2('Account abstraction: wallets get smart')+
  `<p>A classic wallet (an EOA) has one rule: one private key signs everything. That’s rigid and unforgiving — lose the key, lose it all; no daily limits, no recovery. <b>Account abstraction</b> (the ERC-4337 standard) makes the wallet itself a <i>smart contract</i>, so it can have programmable rules:</p>`+
  cards([
    {ico:'🧑‍🤝‍🧑', h:'Social recovery', p:'Lose your device? Trusted friends or guardians can help restore access — recoverable without the original key, once they approve.'},
    {ico:'⛽', h:'Gas sponsorship', p:'A "paymaster" can pay your gas, or let you pay fees in USDC instead of ETH. Onboarding without owning ETH first.'},
    {ico:'🛡️', h:'Guardrails', p:'Daily spend limits, allow-lists, multi-factor signing, session keys for games — all enforced by the wallet contract.'}
  ])+
  tech(`Under ERC-4337, you don’t send a normal transaction — you sign a <b>UserOperation</b>. Special actors called <b>bundlers</b> collect these, wrap them into real transactions, and submit them; an optional <b>paymaster</b> contract can cover the gas. The net effect: wallets can behave like flexible apps instead of a single brittle keypair. Adoption is growing but the seed-phrase EOA is still the default you’ll meet first.`)+
  info(`Since the 2025 Pectra upgrade, <b>EIP-7702</b> offers a lighter path to the same goal: an existing EOA can temporarily delegate to a smart contract’s code <i>without</i> deploying a brand-new wallet. ERC-4337 gives the richest features for new smart accounts; EIP-7702 is the easy on-ramp for the classic key-based wallets most people already have.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"My coins are stored in my MetaMask."', reality:'Your coins are balances on-chain. MetaMask stores the keys that authorize moving them. Reinstall it with your seed phrase and the funds reappear.'},
    {myth:'"Resetting my wallet password recovers my funds."', reality:'The password only unlocks the local app. The seed phrase is the real backup. No password reset and no company can recover funds without it.'},
    {myth:'"A hardware wallet means I can’t get hacked."', reality:'It massively reduces key theft, but you can still be tricked into signing a malicious transaction or approval. The device protects the key, not your judgment.'}
  ])+

  callout('tip','Carry this forward',`A wallet is a keychain. The <b>private key</b> (backed up by your <b>seed phrase</b>) <i>is</i> your account — guard it like your life savings, because it might be. Share your address freely, never your seed. Now that you can hold and sign, let’s look at the things you’ll actually hold: <b>tokens</b>.`)+

  quiz('q-wallets', [
    {q:'Where are your coins actually stored?',
     opts:['Inside the wallet app','On the blockchain; the wallet holds the keys','On the wallet company’s server','In your seed phrase file'],
     a:1, e:'Coins are balances on the ledger. The wallet stores the private keys that authorize moving those balances — which is why a seed phrase can restore everything.'},
    {q:'Which of these is safe to share publicly?',
     opts:['Your private key','Your seed phrase','Your public address','Your wallet password'],
     a:2, e:'Your address is meant to be shared so people can send you funds. The private key, seed phrase, and password must stay secret.'},
    {q:'What does account abstraction (ERC-4337) enable that a plain EOA can’t?',
     opts:['Faster blocks','Programmable wallet rules like social recovery and gas sponsorship','Free transactions forever','Anonymous transactions'],
     a:1, e:'By making the wallet a smart contract, you get features like social recovery, paying gas in other tokens, and spending limits — impossible for a single-key EOA.'}
  ])
});
