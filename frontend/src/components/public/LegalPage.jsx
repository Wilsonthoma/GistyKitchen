import { usePublicLanguage } from "../../context/PublicLanguageContext";

const LEGAL_COPY = {
  en: {
    privacy: {
      title: "Privacy policy",
      intro:
        "This draft explains what information the GistyKitchen website collects through its inquiry form and how it is used.",
      notice:
        "Draft for review: confirm the legal business identity, applicable jurisdiction, data-retention period, hosting and payment providers, and marketing practices before treating this as the final policy.",
      sections: [
        {
          title: "Information you provide",
          text:
            "When you submit an inquiry, we receive your name and phone number, and any email address you choose to provide. You may also provide an event date, estimated guest count, budget, service or menu interest, dietary preferences, and other notes.",
        },
        {
          title: "How inquiry information is used",
          text:
            "The information is used to respond to your inquiry, discuss catering options, prepare an event quote, and coordinate follow-up about the services you requested.",
        },
        {
          title: "Browser preferences",
          text:
            "The website stores your language and light/dark theme preferences in your browser so those settings can be remembered on your next visit.",
        },
        {
          title: "Storage and service providers",
          text:
            "Submitted inquiries are sent to and stored by the website's backend system for staff to manage. The specific hosting, communication, and payment providers—and whether inquiry data is shared with them—must be confirmed before this draft is finalized.",
        },
        {
          title: "Retention and your requests",
          text:
            "A specific retention period has not been supplied for this draft. Confirm how long inquiry records are kept. You may contact us to request access to, correction of, or deletion of your inquiry information, subject to applicable requirements.",
        },
        {
          title: "Contact",
          text:
            "For privacy questions or requests, email bookings@gistykitchen.co.ke or call +254 700 000 000.",
        },
      ],
    },
    terms: {
      title: "Terms of service",
      intro:
        "These draft terms describe the basic process for requesting catering services through the GistyKitchen website.",
      notice:
        "Draft for review: the business must confirm its legal identity, governing law, payment schedule, deposit, cancellation and refund rules, and any liability terms before this page is treated as final.",
      sections: [
        {
          title: "Inquiries and booking confirmation",
          text:
            "Submitting an inquiry is a request for information and does not by itself confirm a booking or reserve an event date. A booking is subject to availability and the terms agreed directly with the GistyKitchen team.",
        },
        {
          title: "Quotes and service details",
          text:
            "The event quote should confirm the selected services, menu, guest count, location, price, and any other agreed details. Review and accept the written quote and booking terms before making a payment.",
        },
        {
          title: "Payments, changes, and cancellations",
          text:
            "Payment amounts and due dates, deposits, cancellations, rescheduling, and refunds must be stated in the booking terms for your event. These details have not been supplied for this draft; contact the team and confirm them in writing before booking.",
        },
        {
          title: "Event and dietary information",
          text:
            "Please provide accurate event details and share known dietary requirements or allergies when requesting a quote. Discuss any dietary needs with the team and confirm what can be accommodated before the menu is agreed.",
        },
        {
          title: "Website content",
          text:
            "Website text, photographs, and other content are provided to describe GistyKitchen's services. Service availability, menus, and prices may change; the written quote for your event should be used to confirm the agreed details.",
        },
        {
          title: "Applicable law and contact",
          text:
            "The governing law and dispute process must be confirmed by the business before these terms are finalized. For questions about a quote or booking, email bookings@gistykitchen.co.ke or call +254 700 000 000.",
        },
      ],
    },
  },
  sw: {
    privacy: {
      title: "Sera ya faragha",
      intro:
        "Rasimu hii inaeleza maelezo ambayo tovuti ya GistyKitchen hupokea kupitia fomu ya maombi na jinsi yanavyotumika.",
      notice:
        "Rasimu ya kukaguliwa: thibitisha jina rasmi la biashara, eneo la sheria husika, muda wa kuhifadhi data, watoa huduma wa tovuti na malipo, na matumizi ya ujumbe wa matangazo kabla ya kuidhinisha sera ya mwisho.",
      sections: [
        {
          title: "Maelezo unayotuma",
          text:
            "Unapotuma ombi, tunapokea jina na nambari yako ya simu, pamoja na barua pepe ukichagua kuitoa. Unaweza pia kutoa tarehe ya hafla, idadi inayokadiriwa ya wageni, bajeti, huduma au menyu unayovutiwa nayo, mapendeleo ya lishe, na maelezo mengine.",
        },
        {
          title: "Matumizi ya maelezo ya ombi",
          text:
            "Maelezo hutumika kujibu ombi lako, kujadili chaguo za upishi, kuandaa makadirio ya hafla, na kufuatilia huduma ulizoomba.",
        },
        {
          title: "Mapendeleo ya kivinjari",
          text:
            "Tovuti huhifadhi mapendeleo yako ya lugha na mandhari ya mwanga/giza kwenye kivinjari ili yaweze kukumbukwa utakapotembelea tena.",
        },
        {
          title: "Uhifadhi na watoa huduma",
          text:
            "Maombi yaliyotumwa hutumwa na kuhifadhiwa kwenye mfumo wa tovuti ili wafanyakazi wayasimamie. Watoa huduma maalum wa upangishaji, mawasiliano na malipo—na iwapo maelezo ya ombi hushirikishwa nao—lazima wathibitishwe kabla ya kukamilisha rasimu hii.",
        },
        {
          title: "Muda wa kuhifadhi na maombi yako",
          text:
            "Muda maalum wa kuhifadhi maombi haujatolewa kwa rasimu hii. Thibitisha muda ambao rekodi za maombi huhifadhiwa. Unaweza kuwasiliana nasi kuomba kuona, kusahihisha au kufuta maelezo ya ombi lako, kulingana na masharti ya sheria husika.",
        },
        {
          title: "Mawasiliano",
          text:
            "Kwa maswali au maombi kuhusu faragha, tuma barua pepe bookings@gistykitchen.co.ke au piga simu +254 700 000 000.",
        },
      ],
    },
    terms: {
      title: "Masharti ya huduma",
      intro:
        "Masharti haya ya rasimu yanaeleza utaratibu wa msingi wa kuomba huduma za upishi kupitia tovuti ya GistyKitchen.",
      notice:
        "Rasimu ya kukaguliwa: biashara lazima ithibitishe jina lake rasmi, sheria itakayotumika, ratiba ya malipo, amana, masharti ya kughairi na kurejeshewa fedha, pamoja na masharti ya dhima kabla ya kuidhinisha ukurasa huu.",
      sections: [
        {
          title: "Maombi na uthibitisho wa nafasi",
          text:
            "Kutuma ombi ni kuomba maelezo na hakuthibitishi nafasi au kuhifadhi tarehe ya hafla. Nafasi hutegemea upatikanaji na masharti yatakayokubaliwa moja kwa moja na timu ya GistyKitchen.",
        },
        {
          title: "Makadirio na maelezo ya huduma",
          text:
            "Makadirio ya hafla yanapaswa kuthibitisha huduma na menyu iliyochaguliwa, idadi ya wageni, eneo, bei, na maelezo mengine yaliyokubaliwa. Pitia na ukubali makadirio yaliyoandikwa na masharti ya nafasi kabla ya kulipa.",
        },
        {
          title: "Malipo, mabadiliko na kughairi",
          text:
            "Kiasi na tarehe za malipo, amana, kughairi, kubadilisha tarehe na kurejeshewa fedha lazima yaelezwe kwenye masharti ya nafasi ya hafla yako. Maelezo haya hayajatolewa kwa rasimu hii; wasiliana na timu na uyathibitishe kwa maandishi kabla ya kuweka nafasi.",
        },
        {
          title: "Maelezo ya hafla na lishe",
          text:
            "Tafadhali toa maelezo sahihi ya hafla na utaje mahitaji ya lishe au mzio unaoujua unapoomba makadirio. Jadili mahitaji hayo na timu na uthibitishe yanayoweza kutekelezwa kabla ya kukubaliana kuhusu menyu.",
        },
        {
          title: "Maudhui ya tovuti",
          text:
            "Maandishi, picha na maudhui mengine ya tovuti hutolewa kueleza huduma za GistyKitchen. Upatikanaji wa huduma, menyu na bei unaweza kubadilika; tumia makadirio yaliyoandikwa kwa hafla yako kuthibitisha makubaliano.",
        },
        {
          title: "Sheria husika na mawasiliano",
          text:
            "Biashara lazima ithibitishe sheria itakayotumika na utaratibu wa kutatua migogoro kabla ya kukamilisha masharti haya. Kwa maswali kuhusu makadirio au nafasi, tuma barua pepe bookings@gistykitchen.co.ke au piga simu +254 700 000 000.",
        },
      ],
    },
  },
};

export default function LegalPage({ page }) {
  const { publicLang } = usePublicLanguage();
  const languageCopy = LEGAL_COPY[publicLang] || LEGAL_COPY.en;
  const copy = page === "privacy" ? languageCopy.privacy : languageCopy.terms;

  return (
    <section className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-3 py-6 sm:px-8 sm:py-10">
      <article className="mx-auto max-w-4xl space-y-5 sm:space-y-7 min-w-0">
        <header className="space-y-2 sm:space-y-3 min-w-0">
          <h1 className="gk-page-title break-words">{copy.title}</h1>
          <p className="max-w-3xl text-[11px] sm:text-sm leading-relaxed md:text-base break-words">
            {copy.intro}
          </p>
        </header>

        <aside
          role="note"
          className="rounded-2xl border p-3 sm:p-5 min-w-0"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
          }}
        >
          <p className="text-[11px] sm:text-sm font-semibold leading-relaxed break-words">
            {copy.notice}
          </p>
        </aside>

        <div className="space-y-3 sm:space-y-4 min-w-0">
          {copy.sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border p-3.5 sm:p-6 min-w-0"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border-subtle)",
              }}
            >
              <h2 className="text-sm sm:text-lg font-bold break-words">
                {section.title}
              </h2>
              <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-sm leading-relaxed break-words">
                {section.text}
              </p>
            </section>
          ))}
        </div>
      </article>
    </section>
  );
}