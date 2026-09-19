import Image from "next/image";
import Link from "next/link";
import Socials from "./components/socials";
import Poll from "./poll";
import styles from "./style/page.module.css";

export default function Homepage() {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col-reverse items-center gap-6 sm:flex-row sm:items-start sm:gap-10">
            <div className="description max-w-prose space-y-4 text-base/relaxed">
                <p>
                    Hey there :wave: ! Welcome to my dump. Please note early on that is not a very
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
                <div className="flex flex-wrap items-center gap-2">
                    If you want to see more of me for some reason: <Socials />
                </div>
                <hr className="border-foreground/15" />
                <Poll />
            </div>
            <Image
                src="/very_professional_photo.jpg"
                width={400}
                height={600}
                sizes="(max-width: 640px) 100vw, 224px"
                className="aspect-3/2 w-full shrink-0 rounded-xl object-cover object-center sm:aspect-2/3 sm:w-56"
                alt="very-professional-photo"
                loading="eager"
            />
        </div>
    );
}
