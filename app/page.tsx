import Image from "./components/image";
import Link from "next/link";
import Socials from "./components/socials";
import Poll from "./poll";
import styles from "./style/page.module.css";

export const revalidate = 60;

export default async function Homepage() {
    let isOnline = false;
    try {
        const res = await fetch("https://azul.syozik.dev", {
            signal: AbortSignal.timeout(2000),
        });
        if (res.status === 200) {
            isOnline = true;
        }
    } catch (e) {
        console.error("azul check failed", e);
    }

    return (
        <div className="flex w-full flex-col-reverse items-center gap-6 sm:flex-row sm:items-start sm:gap-10">
            <div className="max-w-prose space-y-4 text-base/relaxed">
                <p>
                    Hey there 👋 ! Welcome to my dump. Please note early on that is not a very
                    serious/professional website.
                </p>
                <p>This is a place where I can freely express whatever the heck I want.</p>
                <p>
                    My name is Serhii Rubanskyi, I&apos;m a{" "}
                    <s>top-200 EU League of Legends player</s> software engineer with a background
                    in mathematics.
                </p>
                <p className="m-0">Here is a website map: </p>
                <ul className={`${styles.routes} pl-5 list-disc`}>
                    <li>
                        <Link href="/leetcoder">My daily leetcode solutions</Link>
                    </li>
                    <li>
                        <Link href="/photographer">My photography</Link>
                    </li>
                    <li>
                        <Link href="/blogger">My blog</Link>
                    </li>
                </ul>
                <div> 
                    <p>Some of my current projects that I&apos;m working on right now</p>
                    <ul className={`${styles.routes} pl-5 list-disc`}>
                        <li>
                            <a href="https://github.com/Syozik/zen-vim">
                               zen-vim - vim motions for Zen Browser&apos;s sidebar and splits
                            </a>
                        </li>
                        <li>
                            <Link href="/blogger/lofit">
                                lofit - &quot;yet another finance tracker&quot;
                            </Link>
                        </li>
                        <li>
                            <Link href={isOnline ? "https://azul.syozik.dev" : "/blogger/azul"}>
                                Azul board game. Development is finished {isOnline ? "" : "(currently offline)"}
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    If you want to see more of me for some reason: <Socials />
                </div>
                <hr className="border-foreground/15" />
                <Poll />
            </div>
            <Image
                src="/very_professional_photo.jpg"
                sizes="(max-width: 640px) 100vw, 224px"
                className="aspect-3/2 w-full shrink-0 rounded-xl object-cover object-center sm:aspect-2/3 sm:w-56"
                alt="very-professional-photo"
                loading="eager"
            />
        </div>
    );
}
