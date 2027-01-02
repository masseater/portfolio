import { untilUnmount, verbatim } from "@r_masseater/plover";
import {
  Cluster,
  Heading,
  Link,
  Scene,
  SceneFallback,
  SceneHost,
  SceneLoading,
  Stack,
  Text,
  MainRegion,
} from "@r_masseater/plover/ui";
import { Array as Arr, Effect, Function as Fn, pipe, Schema } from "effect";
import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";

import { lead, projectDestinations, sectionDestinations } from "#/home/base.ts";
import type { Destination } from "#/home/base.ts";
import { messages } from "#/messages.ts";

type LocalizedText = ReturnType<typeof verbatim>;

const StartBase = Mount.make("StartBase", {}, (host: HTMLElement) =>
  untilUnmount(
    Effect.promise(() => import("#/home/start-base.ts")).pipe(
      Effect.flatMap(({ startBase }) => startBase(host)),
      Effect.as(Fn.constVoid),
    ),
  ),
);

const LinkList = <Msg>({
  html,
  label,
  destinations,
}: Readonly<{
  html: Html.H<Msg>;
  label: LocalizedText;
  destinations: readonly Destination[];
}>): ReturnType<Html.H<Msg>["ul"]["attr"]> =>
  Stack(html.ul, { gap: "sm" })
    .attr("aria-label", label)
    .children(
      pipe(
        destinations,
        Arr.map(({ name, description, target }) =>
          Cluster(html.li.key(`${name}:${target.href}`), { gap: "sm" }).children(
            Link(html, target).children(verbatim(name)),
            Text(html.span, { quiet: true }).children(verbatim(description)),
          ),
        ),
      ),
    );

const Destinations = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["nav"]["attr"]> => {
  const content = Stack(html.div, { gap: "lg" }).children(
    Heading(html, { level: 1, size: "lg" }).children(verbatim(lead.name)),
    Text(html.p).children(verbatim(lead.description)),
    LinkList({ html, label: messages.text("sections"), destinations: sectionDestinations }),
    LinkList({ html, label: messages.text("projectsLabel"), destinations: projectDestinations }),
  );
  return SceneFallback(html.nav).attr("aria-label", messages.text("homeNav")).children(content);
};

const homeView = <Msg>(html: Html.H<Msg>): ReturnType<Html.H<Msg>["main"]["attr"]> =>
  Scene(MainRegion(html)).children(
    SceneHost(html.div).onMount(StartBase()),
    SceneLoading(html.div).children(messages.text("loading")),
    Destinations(html),
  );

/** @stability experimental */
export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: (step) => step.model,
  view: homeView,
});
