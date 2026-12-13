import publicationAuto from './publicationsAuto.json' with { type: 'json' }
import { mergePublications } from './publicationIdentity.js'

export const publicationTypes = [
  "All",
  "Journal Articles",
  "Conference Proceedings",
]

export const publicationThemes = [
  "All themes",
  "Multiplicative Reasoning",
  "Spatial Reasoning",
  "Fractions",
  "Teacher Education",
  "Place-Based & Indigenous Education",
  "Inclusive Education",
  "Technology & Noticing",
  "Early Childhood Education",
  "Child Development & Rights",
]

export const curatedPublications = [
  {
    id: "kosko-gill-egbedeyi-2026-spatial-structuring",
    title: "Third Grade Students’ Spatial Structuring of Arrays: A Constructive Replication with Eye-Tracking Data",
    year: 2026,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Multiplicative Reasoning", "Spatial Reasoning", "Technology & Noticing"],
    authors: [
      { name: "Kosko, K. W." },
      { name: "Gill, S." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Mathematical Behavior",
    volumeIssuePages: "84, 101352",
    doi: "10.1016/j.jmathb.2026.101352",
    articleUrl: "https://doi.org/10.1016/j.jmathb.2026.101352",
    abstract:
      "A constructive replication study examining third-grade students’ spatial structuring of arrays using eye-tracking data, connecting visual attention with students’ mathematical reasoning.",
  },
  {
    id: "kosko-gandolfi-egbedeyi-2024-embodied-noticing",
    title: "Examining Preservice Teachers’ Embodied Noticing when Viewing Traditional and Holographic Videos of Students’ Fraction Division",
    year: 2024,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Fractions", "Teacher Education", "Technology & Noticing"],
    authors: [
      { name: "Kosko, K. W." },
      { name: "Gandolfi, E." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Technology and Teacher Education",
    volumeIssuePages: "32(1), 99–122",
    articleUrl: "https://www.learntechlib.org/j/JTATE/v/32/n/1/",
    abstract:
      "Examines preservice teachers’ embodied noticing while viewing traditional and holographic videos of students’ fraction-division reasoning.",
  },
  {
    id: "egbedeyi-2024-indigenous-games",
    title: "Teachers’ Awareness and Utilisation of Indigenous Games as Instructional Resources for Holistic Development of Children in Ondo West Local Government, Nigeria",
    year: 2024,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Place-Based & Indigenous Education", "Teacher Education", "Early Childhood Education"],
    authors: [{ name: "Egbedeyi, T. F.", self: true }],
    venue: "Journal of Educational Research in Developing Areas (JEREDA)",
    volumeIssuePages: "5(1), 72–81",
    doi: "10.47434/JEREDA.5.1.2024.72",
    articleUrl: "https://doi.org/10.47434/JEREDA.5.1.2024.72",
    abstract:
      "Investigates teachers’ awareness and utilisation of indigenous games as instructional resources supporting children’s holistic development.",
  },
  {
    id: "egbedeyi-2023-book-review",
    title: "Book Review: Elders’ Cultural Knowledge and the Question of Black/African Indigeneity in Education, Critical Studies of Education",
    year: 2023,
    type: "Journal Articles",
    subtype: "Book Review",
    themes: ["Place-Based & Indigenous Education", "Early Childhood Education"],
    authors: [{ name: "Egbedeyi, T. F.", self: true }],
    venue: "Global Studies of Childhood",
    volumeIssuePages: "1–3",
    doi: "10.1177/20436106231156468",
    articleUrl: "https://doi.org/10.1177/20436106231156468",
    abstract:
      "A scholarly review engaging questions of elders’ cultural knowledge, Black/African indigeneity, and their implications for education.",
  },
  {
    id: "oladele-egbedeyi-olalowo-2023-igba-oju",
    title: "Prospect of “Igba Oju” in African Philosophy: Pathway to Moral Development of Young Children in Southwestern Nigeria",
    year: 2023,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Place-Based & Indigenous Education", "Early Childhood Education", "Child Development & Rights"],
    authors: [
      { name: "Oladele, M. T." },
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Olalowo, I. E." },
    ],
    venue: "KWASU International Journal of Education",
    volumeIssuePages: "6(1), 132–139",
    articleUrl: "",
    abstract:
      "Explores the prospects of “Igba Oju” in African philosophy as a pathway to the moral development of young children in Southwestern Nigeria.",
  },
  {
    id: "egbedeyi-babalola-2023-inclusive-school",
    title: "Availability and Challenges of Inclusive Lower Primary Education School",
    year: 2023,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Inclusive Education", "Early Childhood Education"],
    authors: [
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Babalola, A. E." },
    ],
    venue: "Indonesian Journal of Community and Special Needs Education",
    volumeIssuePages: "3(2), 93–102",
    articleUrl: "",
    abstract:
      "Examines the availability of inclusive lower-primary education schools and challenges affecting implementation and access.",
  },
  {
    id: "babalola-egbedeyi-2022-preschool-covid",
    title: "Management of Pre-Schools in Ibadan Northeast Local Government Area, Oyo State Nigeria during Covid-19 Pandemic Lockdown: Activities, Challenges and Effects",
    year: 2022,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Early Childhood Education"],
    authors: [
      { name: "Babalola, A. E." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Elementary Education",
    volumeIssuePages: "31(2), 31–50",
    articleUrl: "",
    abstract:
      "Examines preschool management activities, challenges, and effects during the COVID-19 pandemic lockdown in Ibadan Northeast Local Government Area.",
  },
  {
    id: "egbedeyi-2021-child-rights",
    title: "Domestication of Child’s Rights Act in Nigeria Using Language of Immediate Environment",
    year: 2021,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Child Development & Rights", "Early Childhood Education"],
    authors: [{ name: "Egbedeyi, T. F.", self: true }],
    venue: "Journal of Educational Research on Children, Parents and Teachers",
    volumeIssuePages: "2(3), 398–406",
    articleUrl: "https://ercptjournal.org",
    abstract:
      "Discusses domestication of the Child’s Rights Act in Nigeria through the use of language from children’s immediate environment.",
  },
  {
    id: "egbedeyi-2020-teachers-inclusive",
    title: "Teachers Knowledge of Inclusive Lower Primary Education in Ifako-Ijaiye Local Government Area of Lagos State, Nigeria",
    year: 2020,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Inclusive Education", "Teacher Education", "Early Childhood Education"],
    authors: [{ name: "Egbedeyi, T. F.", self: true }],
    venue: "International Journal of Emerging Issues in Early Childhood Education (IJEIECE)",
    volumeIssuePages: "2(2), 116–126",
    articleUrl: "http://journals.rsfpress.com/index.php/ijeiece",
    abstract:
      "Examines teachers’ knowledge of inclusive lower-primary education in Ifako-Ijaiye Local Government Area of Lagos State, Nigeria.",
  },
  {
    id: "enoch-egbedeyi-2020-child-labour",
    title: "A Qualitative Approach to the Children’s Views toward Child Labour in Nigeria",
    year: 2020,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Child Development & Rights", "Early Childhood Education"],
    authors: [
      { name: "Enoch, S. A." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Ibadan Journal of Child Development and Educational Foundations",
    volumeIssuePages: "1(1), 14–25",
    articleUrl: "https://www.researchgate.net/publication/344344670",
    abstract:
      "Uses a qualitative approach to examine children’s views of child labour in Nigeria.",
  },
  {
    id: "olajide-egbedeyi-ogunniyi-kayode-banda-2019-empathic",
    title: "Ethical Dimension of Empathic Pedagogy in Primary Education and Its Implication on Nigeria’s Political Stability",
    year: 2019,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Teacher Education", "Early Childhood Education"],
    authors: [
      { name: "Olajide, O. T." },
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Ogunniyi, L. O." },
      { name: "Kayode, O. G." },
      { name: "Banda, O. F." },
    ],
    venue: "Nigerian Journal of Educational Philosophy",
    volumeIssuePages: "30(2), 223–231",
    articleUrl: "",
    abstract:
      "Examines the ethical dimension of empathic pedagogy in primary education and its implications for political stability in Nigeria.",
  },
  {
    id: "egbedeyi-ogunniyi-hamzat-2019-community-participation",
    title: "Community Participation in and Ownership of Early Childhood Education in Southwestern Nigeria",
    year: 2019,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Early Childhood Education", "Place-Based & Indigenous Education"],
    authors: [
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Ogunniyi, L. O." },
      { name: "Hamzat, O. O." },
    ],
    venue: "Journal of Early Childhood Association of Nigeria (JECAN)",
    volumeIssuePages: "8(1), 322–334",
    articleUrl: "",
    abstract:
      "Examines community participation in and ownership of early childhood education in Southwestern Nigeria.",
  },
  {
    id: "ogunniyi-hamzat-egbedeyi-2018-parenting",
    title: "Parenting Styles and School Environment as Correlates of Children’s Socio-Emotional Development in Ibadan, Oyo State",
    year: 2018,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Child Development & Rights", "Early Childhood Education"],
    authors: [
      { name: "Ogunniyi, L. O." },
      { name: "Hamzat, O. O." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Early Childhood Association of Nigeria (JECAN)",
    volumeIssuePages: "7(2), 436–448",
    articleUrl: "",
    abstract:
      "Examines relationships among parenting styles, school environment, and children’s socio-emotional development in Ibadan, Oyo State.",
  },
  {
    id: "kayode-olawoyin-ogunniyi-egbedeyi-2018-policy",
    title: "Assessing the Implementation of the Early Childcare Development and Education Policy in Oriade Local Government of Osun State",
    year: 2018,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Early Childhood Education"],
    authors: [
      { name: "Kayode-Olawoyin, L." },
      { name: "Ogunniyi, L. O." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Early Childhood Association of Nigeria (JECAN)",
    volumeIssuePages: "7(1), 197–210",
    articleUrl: "",
    abstract:
      "Assesses implementation of the Early Childcare Development and Education policy in Oriade Local Government of Osun State.",
  },
  {
    id: "salami-egbedeyi-2018-inclusive-benefits",
    title: "Inclusive Lower Primary Education: Parents’ Awareness of the Economic and Social Benefits",
    year: 2018,
    type: "Journal Articles",
    subtype: "Peer-Reviewed Journal Article",
    themes: ["Inclusive Education", "Early Childhood Education"],
    authors: [
      { name: "Salami, I. A." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue: "Journal of Positive Psychology and Counselling",
    volumeIssuePages: "2(1), 33–45",
    articleUrl: "http://www.researchgate.net/publication/344266353",
    abstract:
      "Examines parents’ awareness of the economic and social benefits associated with inclusive lower-primary education.",
  },
  {
    id: "egbedeyi-kosko-2026-multiplication-algorithms-errors",
    title: "Fifth–Sixth Grade Students’ Algorithm Use, Responses, and Errors in Multi-Digit Multiplication",
    year: 2026,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Multiplicative Reasoning"],
    authors: [
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Kosko, K. W." },
    ],
    venue:
      "Proceedings of the Forty-Eighth Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 609–613",
    publisher: "Brigham Young University",
    doi: "10.51272/pmena.48.2026",
    doiScope: "proceedings-volume",
    articleUrl: "",
    abstract: "",
  },
  {
    id: "kosko-egbedeyi-wang-gill-2026-decimal-multiplication",
    title: "Students’ Multiplicative Reasoning in Decimal Multiplication",
    year: 2026,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Multiplicative Reasoning"],
    authors: [
      { name: "Kosko, K. W." },
      { name: "Egbedeyi, T.", self: true },
      { name: "Wang, J." },
      { name: "Gill, S." },
    ],
    venue:
      "Proceedings of the Forty-Eighth Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 586–594",
    publisher: "Brigham Young University",
    doi: "10.51272/pmena.48.2026",
    doiScope: "proceedings-volume",
    articleUrl: "",
    abstract: "",
  },
  {
    id: "zolfaghari-et-al-egbedeyi-2026-kindergarten-robotics",
    title: "Enhancing Kindergarten Spatial Reasoning through Robotics Integration",
    year: 2026,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Spatial Reasoning", "Technology & Noticing", "Early Childhood Education"],
    authors: [
      { name: "Zolfaghari, M." },
      { name: "Oyewole, P." },
      { name: "Miller-Marsh, M." },
      { name: "Kratcoski, A." },
      { name: "Stoll, J." },
      { name: "Olalowo, I." },
      { name: "McNeal, T." },
      { name: "Egbedeyi, T.", self: true },
    ],
    venue:
      "Proceedings of the Forty-Eighth Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 1797–1801",
    publisher: "Brigham Young University",
    doi: "10.51272/pmena.48.2026",
    doiScope: "proceedings-volume",
    articleUrl: "",
    abstract: "",
  },
  {
    id: "kosko-egbedeyi-gill-2025-division-multiplication",
    title: "Children’s Multi-Digit Division & Multiplication Strategies",
    year: 2025,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Multiplicative Reasoning"],
    authors: [
      { name: "Kosko, K. W." },
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Gill, S." },
    ],
    venue:
      "Proceedings of the Forty-Seventh Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 1584–1585",
    publisher: "Pennsylvania State University",
    doi: "10.51272/pmena.47.2025",
    doiScope: "proceedings-volume",
    articleUrl: "https://doi.org/10.51272/pmena.47.2025",
    abstract:
      "Examines children’s strategies in multi-digit division and multiplication and what those strategies reveal about developing multiplicative reasoning.",
  },
  {
    id: "egbedeyi-kosko-2025-algorithms",
    title: "Algorithms Used in Solving Multi-Digit Multiplication",
    year: 2025,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Multiplicative Reasoning"],
    authors: [
      { name: "Egbedeyi, T. F.", self: true },
      { name: "Kosko, K. W." },
    ],
    venue:
      "Proceedings of the Forty-Seventh Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 1551–1555",
    publisher: "Pennsylvania State University",
    doi: "10.51272/pmena.47.2025",
    doiScope: "proceedings-volume",
    articleUrl: "https://doi.org/10.51272/pmena.47.2025",
    abstract:
      "Examines the algorithms used by students when solving multi-digit multiplication and what those choices reveal about strategy use and mathematical understanding.",
  },
  {
    id: "babalola-egbedeyi-2025-indigenous-pedagogies",
    title: "Reclaiming Africa Indigenous Pedagogies for Hope and Sanctuary in Early Math Learning",
    year: 2025,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Place-Based & Indigenous Education", "Early Childhood Education"],
    authors: [
      { name: "Babalola, A. E." },
      { name: "Egbedeyi, T. F.", self: true },
    ],
    venue:
      "Proceedings of the Forty-Seventh Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 1100–1101",
    publisher: "Pennsylvania State University",
    doi: "10.51272/pmena.47.2025",
    doiScope: "proceedings-volume",
    articleUrl: "https://doi.org/10.51272/pmena.47.2025",
    abstract:
      "Explores indigenous pedagogies as sources of hope, belonging, and culturally grounded early mathematics learning in African contexts.",
  },
  {
    id: "gill-kosko-egbedeyi-2025-partial-products",
    title: "Fifth-Grade Students’ Multiplicative Reasoning when Engaging with Partial Products",
    year: 2025,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Multiplicative Reasoning"],
    authors: [
      { name: "Gill, S." },
      { name: "Kosko, K. W." },
      { name: "Egbedeyi, T.", self: true },
    ],
    venue: "Proceedings of the 52nd Annual Meeting of the Research Council on Mathematics Learning",
    volumeIssuePages: "pp. 9–16",
    publisher: "RCML",
    articleUrl: "",
    abstract:
      "Examines fifth-grade students’ multiplicative reasoning while engaging with partial products and the ways students attend to and explain intermediate products.",
  },
  {
    id: "egbedeyi-kosko-2024-common-fraction-error",
    title: "Preservice Teachers’ Replications of a Common Fraction Error",
    year: 2024,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Fractions", "Teacher Education"],
    authors: [
      { name: "Egbedeyi, T.", self: true },
      { name: "Kosko, K. W." },
    ],
    venue:
      "Proceedings of the Forty-Sixth Annual Meeting of the North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "pp. 1049–1050",
    publisher: "Cleveland, OH",
    articleUrl: "",
    abstract:
      "Examines preservice teachers’ replications of a common fraction error and what those responses reveal about mathematical knowledge for teaching.",
  },
  {
    id: "kosko-egbedeyi-gandolfi-2023-embodied-noticing",
    title: "Exploring Preservice Teachers’ Embodied Noticing of Students’ Fraction Division",
    year: 2023,
    type: "Conference Proceedings",
    subtype: "Peer-Reviewed Conference Proceeding",
    themes: ["Fractions", "Teacher Education", "Technology & Noticing"],
    authors: [
      { name: "Kosko, K. W." },
      { name: "Egbedeyi, T.", self: true },
      { name: "Gandolfi, E." },
    ],
    venue:
      "North American Chapter of the International Group for the Psychology of Mathematics Education",
    volumeIssuePages: "1, 418–427",
    articleUrl: "",
    abstract:
      "Explores preservice teachers’ embodied noticing of students’ fraction-division reasoning.",
  },
]

export const publications = mergePublications(curatedPublications, publicationAuto.records)
export const publicationSyncUpdatedAt = publicationAuto.updatedAt

export function scholarSearchUrl(title) {
  return `https://scholar.google.com/scholar?q=${encodeURIComponent(title)}`
}

export function getFeaturedByType(type, count = 3) {
  return publications
    .filter((publication) => publication.type === type)
    .sort((a, b) => b.year - a.year)
    .slice(0, count)
}
